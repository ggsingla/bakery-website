import { useEffect, useState } from 'react';
import { RocketIcon } from '@sanity/icons';
import {
  Button,
  Card,
  Container,
  Flex,
  Heading,
  Stack,
  Text,
  TextInput,
  useToast,
} from '@sanity/ui';
import { definePlugin, useClient } from 'sanity';

// The dot keeps this document out of public API reads; don't rename it.
const SETTINGS_ID = 'secrets.deploy';
const HOOK_PATTERN =
  /^https:\/\/api\.vercel\.com\/v1\/integrations\/deploy\/[\w-]+\/[\w-]+$/;

function PublishSite() {
  const client = useClient({ apiVersion: '2025-02-19' });
  const toast = useToast();
  const [hookUrl, setHookUrl] = useState<string | null>(null);
  const [lastPublishedAt, setLastPublishedAt] = useState<string | null>(null);
  const [draftCount, setDraftCount] = useState(0);
  const [input, setInput] = useState('');
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    client
      .fetch<{
        settings: { hookUrl?: string; lastPublishedAt?: string } | null;
        drafts: number;
      }>(
        `{
          "settings": *[_id == $id][0]{hookUrl, lastPublishedAt},
          "drafts": count(*[_id in path("drafts.**")])
        }`,
        { id: SETTINGS_ID },
        { perspective: 'raw', useCdn: false }
      )
      .then(({ settings, drafts }) => {
        if (!active) return;
        setHookUrl(settings?.hookUrl ?? null);
        setLastPublishedAt(settings?.lastPublishedAt ?? null);
        setDraftCount(drafts);
      })
      .catch(() => active && setLoadError(true))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [client]);

  const saveHook = async () => {
    const url = input.trim();
    setBusy(true);
    try {
      await client
        .transaction()
        .createIfNotExists({ _id: SETTINGS_ID, _type: 'deploySettings' })
        .patch(SETTINGS_ID, { set: { hookUrl: url } })
        .commit();
      setHookUrl(url);
      setInput('');
      setEditing(false);
    } catch {
      toast.push({ status: 'error', title: 'Could not save the deploy hook' });
    } finally {
      setBusy(false);
    }
  };

  const publish = async () => {
    if (!hookUrl) return;
    setBusy(true);
    try {
      const response = await fetch(hookUrl, { method: 'POST' });
      if (!response.ok) throw new Error(`Vercel returned ${response.status}`);
    } catch (error) {
      toast.push({
        status: 'error',
        title: 'Could not start the deployment',
        description: error instanceof Error ? error.message : undefined,
      });
      setBusy(false);
      return;
    }

    toast.push({
      status: 'success',
      title: 'Deployment started',
      description: 'The website will update in a few minutes.',
    });
    const now = new Date().toISOString();
    setLastPublishedAt(now);
    await client
      .patch(SETTINGS_ID)
      .set({ lastPublishedAt: now })
      .commit()
      .catch(() => undefined);
    setBusy(false);
  };

  const showSetup = !hookUrl || editing;

  return (
    <Container width={1} padding={5}>
      <Stack space={5}>
        <Heading as='h1' size={3}>
          Publish site
        </Heading>

        {loading && <Text muted>Loading…</Text>}

        {loadError && (
          <Card tone='critical' padding={4} radius={2} border>
            <Text>
              Could not load the deploy settings. Reload to try again.
            </Text>
          </Card>
        )}

        {!loading && !loadError && showSetup && (
          <Stack space={4}>
            <Text muted>
              Paste the deploy hook URL from Vercel: Project Settings → Git →
              Deploy Hooks.
            </Text>
            <TextInput
              aria-label='Vercel deploy hook URL'
              type='password'
              autoComplete='off'
              placeholder='https://api.vercel.com/v1/integrations/deploy/…'
              value={input}
              onChange={event => setInput(event.currentTarget.value)}
            />
            <Flex gap={2}>
              <Button
                text='Save'
                tone='primary'
                disabled={busy || !HOOK_PATTERN.test(input.trim())}
                onClick={saveHook}
              />
              {editing && (
                <Button
                  text='Cancel'
                  mode='ghost'
                  onClick={() => setEditing(false)}
                />
              )}
            </Flex>
          </Stack>
        )}

        {!loading && !loadError && !showSetup && (
          <Stack space={4}>
            <Text muted>Rebuilds the website with all published content.</Text>
            {draftCount > 0 && (
              <Card tone='caution' padding={4} radius={2} border>
                <Text>
                  {draftCount === 1
                    ? '1 document has unpublished changes that will not go live.'
                    : `${draftCount} documents have unpublished changes that will not go live.`}
                </Text>
              </Card>
            )}
            <Flex gap={2}>
              <Button
                icon={RocketIcon}
                text='Publish site'
                tone='positive'
                loading={busy}
                disabled={busy}
                onClick={publish}
              />
              <Button
                text='Change hook'
                mode='bleed'
                disabled={busy}
                onClick={() => setEditing(true)}
              />
            </Flex>
            {lastPublishedAt && (
              <Text size={1} muted>
                Last started {new Date(lastPublishedAt).toLocaleString()}
              </Text>
            )}
          </Stack>
        )}
      </Stack>
    </Container>
  );
}

export const publishSiteTool = definePlugin({
  name: 'publish-site',
  tools: [
    {
      name: 'publish-site',
      title: 'Publish site',
      icon: RocketIcon,
      component: PublishSite,
    },
  ],
});
