import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('../../src/hooks/useInterUseCases', () => ({
  default: () => ({ setIsShow: vi.fn(), init: vi.fn() }),
}));
vi.mock('../../src/hooks/useUseCases', () => ({
  default: () => ({ enabled: () => true }),
}));
vi.mock('../../src/hooks/useModel', () => ({
  MODELS: new Proxy({}, { get: () => [] }),
}));
vi.mock('../../src/components/CardDemo', () => ({
  default: (props: { label: string; onClickDemo: () => void }) => (
    <button onClick={props.onClickDemo}>{props.label}</button>
  ),
}));

import LandingPage from '../../src/pages/LandingPage';

/** Shows the current URL so that the test can read it. */
const CurrentUrl = () => {
  const { pathname, search } = useLocation();
  return <output>{pathname + search}</output>;
};

afterEach(cleanup);

it('opens the chat without an initial prompt', () => {
  render(
    <MemoryRouter>
      <LandingPage />
      <CurrentUrl />
    </MemoryRouter>
  );
  fireEvent.click(screen.getByText('landing.use_cases.chat.title'));
  expect(screen.getByRole('status').textContent).toBe('/chat');
});
