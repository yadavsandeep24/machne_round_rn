import { fireEvent, render, screen } from '@testing-library/react-native';

import { resetHinge, setHinge } from '../../../../test/fakeHinge';
import { WalletScreen } from '../WalletScreen';

jest.mock('expo-hinge', () => jest.requireActual('../../../../test/fakeHinge'));

const flat = { angle: 180, status: 'fullyOpen' } as const;
const tabletop = { angle: 100, status: 'partiallyOpen' } as const;
const closed = { angle: 0, status: 'closed' } as const;

const balance = () => screen.getByTestId('balance');

beforeEach(resetHinge);

test('starts masked and shows the live posture', async () => {
  await setHinge(flat);
  await render(<WalletScreen />);
  expect(screen.getByText('Open flat · 180°')).toBeTruthy();
  expect(balance()).toHaveTextContent('₹ ••••••');
});

test('folding shut re-masks the balance; unfolding does not reveal it', async () => {
  await setHinge(flat);
  await render(<WalletScreen />);
  await fireEvent.press(screen.getByRole('button', { name: 'Show balance' }));
  expect(balance()).toHaveTextContent('₹1,24,500.00');
  expect(screen.getByTestId('card')).toHaveTextContent('Card •••• 4242');

  await setHinge(closed);
  expect(screen.getByText('Folded shut · 0°')).toBeTruthy();
  expect(balance()).toHaveTextContent('₹ ••••••');
  expect(screen.getByText('Hidden automatically when you folded the phone.')).toBeTruthy();

  await setHinge(flat);
  expect(balance()).toHaveTextContent('₹ ••••••');
});

test('Android-style small angle with status unknown also masks', async () => {
  await setHinge(flat);
  await render(<WalletScreen />);
  await fireEvent.press(screen.getByRole('button', { name: 'Show balance' }));
  await setHinge({ angle: 4, status: 'unknown' });
  expect(balance()).toHaveTextContent('₹ ••••••');
});

test('tabletop offers counter mode, and leaving tabletop closes it', async () => {
  await setHinge(flat);
  await render(<WalletScreen />);
  expect(screen.queryByRole('button', { name: 'Show pay QR to customer' })).toBeNull();

  await setHinge(tabletop);
  await fireEvent.press(screen.getByRole('button', { name: 'Show pay QR to customer' }));
  expect(screen.getByTestId('counter-panel')).toBeTruthy();
  expect(screen.getByText('Scan to pay asha.store@okbank')).toBeTruthy();

  await setHinge(flat);
  expect(screen.queryByTestId('counter-panel')).toBeNull();

  await setHinge(tabletop);
  expect(screen.queryByTestId('counter-panel')).toBeNull();
});

test('a phone with no hinge just shows the wallet', async () => {
  await render(<WalletScreen />);
  expect(screen.getByText('No hinge detected')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Show pay QR to customer' })).toBeNull();
});
