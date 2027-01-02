import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Money } from '../components/ui';

describe('Money component', () => {
  it('renders USD with its ISO code and two decimal places', () => {
    render(<Money amount="1234.50" currency="USD" />);
    expect(screen.getByText('USD 1,234.50')).toBeInTheDocument();
  });

  it('renders JPY with no decimal places', () => {
    render(<Money amount="5000" currency="JPY" />);
    expect(screen.getByText('JPY 5,000')).toBeInTheDocument();
  });
});
