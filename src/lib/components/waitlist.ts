const WAITLIST_ADDRESS = 'https://getlaunchlist.com/s/kn5cJv';

export type WaitlistEntry = {
	name: string;
	email: string;
};

export type WaitlistOutcome = { isJoined: true } | { isJoined: false; problem: string };

export async function joinWaitlist({ name, email }: WaitlistEntry): Promise<WaitlistOutcome> {
	const trimmedEmail = email.trim();
	if (trimmedEmail === '') return { isJoined: false, problem: 'Email is required' };

	const formData = new FormData();
	formData.append('name', name.trim());
	formData.append('email', trimmedEmail);

	try {
		const response = await fetch(WAITLIST_ADDRESS, { method: 'POST', body: formData });
		if (response.ok) return { isJoined: true };

		console.error(`[waitlist] The waitlist answered with status ${response.status}`);
	} catch (error) {
		console.error('[waitlist] Could not reach the waitlist', error);
	}
	return { isJoined: false, problem: 'Failed to join waitlist. Please try again.' };
}
