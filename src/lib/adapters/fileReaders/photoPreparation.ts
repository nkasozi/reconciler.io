const MAXIMUM_IMAGE_SIDE_IN_PIXELS = 3200;
const MINIMUM_IMAGE_WIDTH_IN_PIXELS = 1600;
const CHANNELS_PER_PIXEL = 4;
const BRIGHTEST_CHANNEL_VALUE = 255;

// How strongly the eye perceives each colour (ITU-R BT.601), so contrast survives the conversion.
const RED_LUMINANCE = 0.299;
const GREEN_LUMINANCE = 0.587;
const BLUE_LUMINANCE = 0.114;

type GrayLevelRange = { darkestLevel: number; brightestLevel: number };

/** Resizes a photo to a size the text reader handles well and turns it into crisp grayscale. */
export async function prepareImageForOcr(imageFile: File): Promise<HTMLCanvasElement> {
	const imageBitmap = await createImageBitmap(imageFile, { imageOrientation: 'from-image' });
	const scaleFactor = chooseScaleFactor(imageBitmap.width, imageBitmap.height);

	const imageCanvas = document.createElement('canvas');
	imageCanvas.width = Math.round(imageBitmap.width * scaleFactor);
	imageCanvas.height = Math.round(imageBitmap.height * scaleFactor);
	const canvasContext = imageCanvas.getContext('2d', { willReadFrequently: true });
	if (!canvasContext) throw new Error('Your browser could not prepare the photo.');

	canvasContext.imageSmoothingQuality = 'high';
	canvasContext.drawImage(imageBitmap, 0, 0, imageCanvas.width, imageCanvas.height);
	imageBitmap.close();

	convertCanvasToHighContrastGrayscale(canvasContext, imageCanvas.width, imageCanvas.height);
	console.log(`[photoPreparation] Prepared photo at ${imageCanvas.width}×${imageCanvas.height}`);
	return imageCanvas;
}

/** Shrinks huge photos and enlarges narrow ones, without ever passing the maximum side. */
export function chooseScaleFactor(imageWidth: number, imageHeight: number): number {
	const largestAllowedScale = MAXIMUM_IMAGE_SIDE_IN_PIXELS / Math.max(imageWidth, imageHeight);
	const shrinkFactor = Math.min(1, largestAllowedScale);
	const growFactor = Math.max(1, MINIMUM_IMAGE_WIDTH_IN_PIXELS / (imageWidth * shrinkFactor));
	return Math.min(shrinkFactor * growFactor, largestAllowedScale);
}

function convertCanvasToHighContrastGrayscale(
	canvasContext: CanvasRenderingContext2D,
	canvasWidth: number,
	canvasHeight: number
): boolean {
	const imageData = canvasContext.getImageData(0, 0, canvasWidth, canvasHeight);
	const grayLevelRange = storeGrayLevelsInRedChannel(imageData.data);
	stretchGrayLevelsAcrossChannels(imageData.data, grayLevelRange);
	canvasContext.putImageData(imageData, 0, 0);
	return true;
}

// The red channel holds the intermediate result, which avoids a second buffer for a large photo.
function storeGrayLevelsInRedChannel(channelValues: Uint8ClampedArray): GrayLevelRange {
	let darkestLevel = BRIGHTEST_CHANNEL_VALUE;
	let brightestLevel = 0;

	for (let offset = 0; offset < channelValues.length; offset += CHANNELS_PER_PIXEL) {
		const grayLevel =
			RED_LUMINANCE * channelValues[offset] +
			GREEN_LUMINANCE * channelValues[offset + 1] +
			BLUE_LUMINANCE * channelValues[offset + 2];
		channelValues[offset] = grayLevel;
		darkestLevel = Math.min(darkestLevel, grayLevel);
		brightestLevel = Math.max(brightestLevel, grayLevel);
	}

	return { darkestLevel, brightestLevel };
}

function stretchGrayLevelsAcrossChannels(
	channelValues: Uint8ClampedArray,
	{ darkestLevel, brightestLevel }: GrayLevelRange
): boolean {
	const levelRange = Math.max(1, brightestLevel - darkestLevel);

	for (let offset = 0; offset < channelValues.length; offset += CHANNELS_PER_PIXEL) {
		const stretchedLevel =
			((channelValues[offset] - darkestLevel) / levelRange) * BRIGHTEST_CHANNEL_VALUE;
		channelValues[offset] = stretchedLevel;
		channelValues[offset + 1] = stretchedLevel;
		channelValues[offset + 2] = stretchedLevel;
	}

	return true;
}
