import { afterEach, describe, expect, it, vi } from 'vitest';
import { joinWaitlist } from './waitlist';

const FAILURE = {
	isJoined: false,
	problem: 'Failed to join waitlist. Please try again.'
};

function replaceFetchWith(answer: () => Promise<Response>): ReturnType<typeof vi.fn> {
	const fakeFetch = vi.fn(answer);
	vi.stubGlobal('fetch', fakeFetch);
	return fakeFetch;
}

describe('joining the waitlist', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('sends a trimmed name and email', async () => {
		const fakeFetch = replaceFetchWith(async () => new Response(null, { status: 200 }));

		const outcome = await joinWaitlist({ name: ' Ada ', email: ' ada@example.com ' });
		const { body } = fakeFetch.mock.calls[0][1] as { body: FormData };

		expect(outcome).toEqual({ isJoined: true });
		expect([body.get('name'), body.get('email')]).toEqual(['Ada', 'ada@example.com']);
	});

	it('asks for an email without contacting anyone', async () => {
		const fakeFetch = replaceFetchWith(async () => new Response());

		expect(await joinWaitlist({ name: 'Ada', email: '  ' })).toMatchObject({ isJoined: false });
		expect(fakeFetch).not.toHaveBeenCalled();
	});

	it('reports a refusal and a lost connection', async () => {
		replaceFetchWith(async () => new Response(null, { status: 500 }));
		expect(await joinWaitlist({ name: '', email: 'ada@example.com' })).toEqual(FAILURE);

		replaceFetchWith(() => Promise.reject(new Error('offline')));
		expect(await joinWaitlist({ name: '', email: 'ada@example.com' })).toEqual(FAILURE);
	});
});
