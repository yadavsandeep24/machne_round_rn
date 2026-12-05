import { render, screen } from '@testing-library/react-native';

import App from '../App';
import { testServices } from '../test/testServices';

test('app shell renders the wallet screen (no hinge in tests)', async () => {
  await render(<App services={testServices()} />);
  expect(await screen.findByText('No hinge detected')).toBeTruthy();
});
