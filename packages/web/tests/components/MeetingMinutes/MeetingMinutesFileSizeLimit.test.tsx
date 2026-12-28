import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const { addFiles } = vi.hoisted(() => ({ addFiles: vi.fn() }));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'ja', resolvedLanguage: 'ja' },
  }),
}));
vi.mock('../../../src/hooks/useTranscribeJobs', () => ({
  default: () => ({
    jobs: [],
    pending: [],
    addFiles,
    dismissPending: vi.fn(),
    loadResult: vi.fn(),
    deleteJob: vi.fn(),
  }),
  TranscribeResultExpiredError: class extends Error {},
}));
vi.mock('../../../src/hooks/useUserSetting', () => ({
  default: () => ({ settingTranscribeLanguageOptions: ['ja-JP', 'en-US'] }),
}));

import MeetingMinutesFile from '../../../src/components/MeetingMinutes/MeetingMinutesFile';

const LIMIT = 2 * 1024 * 1024 * 1024;

/** Creates a file that reports the given size without allocating it. */
const fileOfSize = (name: string, size: number): File => {
  const file = new File(['x'], name, { type: 'audio/mpeg' });
  Object.defineProperty(file, 'size', { value: size });
  return file;
};

/** Renders the component and selects the given files. */
const selectFiles = (files: File[]) => {
  const { container } = render(
    <MemoryRouter>
      <MeetingMinutesFile />
    </MemoryRouter>
  );
  const input = container.querySelector('#file_input')!;
  fireEvent.change(input, { target: { files } });
  return input;
};

/** Clicks the button that starts the transcription. */
const startTranscription = () => {
  fireEvent.click(screen.getByText('meetingMinutes.speech_recognition'));
};

beforeEach(() => addFiles.mockClear());
afterEach(cleanup);

describe('MeetingMinutesFile size limit', () => {
  it('rejects the selection when any file is over 2 GB', () => {
    selectFiles([fileOfSize('a.mp3', 10), fileOfSize('b.mp3', LIMIT + 1)]);
    expect(screen.getByText('transcribe.file_too_large')).toBeTruthy();
    startTranscription();
    expect(addFiles).not.toHaveBeenCalled();
  });

  it('accepts a file of exactly 2 GB', () => {
    selectFiles([fileOfSize('a.mp3', LIMIT)]);
    expect(screen.queryByText('transcribe.file_too_large')).toBeNull();
    startTranscription();
    expect(addFiles).toHaveBeenCalledTimes(1);
  });

  it('clears the error when a valid file is selected next', () => {
    const input = selectFiles([fileOfSize('a.mp3', LIMIT + 1)]);
    fireEvent.change(input, { target: { files: [fileOfSize('b.mp3', 10)] } });
    expect(screen.queryByText('transcribe.file_too_large')).toBeNull();
  });
});
