import { validEvent } from '../../agent-skills/referral';

export function POST({ headers }: Request) {
  if (headers.get('sec-fetch-site') !== 'same-origin') return new Response(null, { status: 403 });
  const event = headers.get('x-event') ?? '';
  const source = headers.get('x-source') ?? '';
  const plugin = headers.get('x-plugin') ?? '';
  if (!validEvent(event, source, plugin)) return new Response(null, { status: 400 });
  console.info(JSON.stringify({ channel: 'agent-skills', event, source, plugin }));
  return new Response(null, { status: 204 });
}
