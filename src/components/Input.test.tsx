import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Input, Textarea, Select } from './Input';
import { Search } from 'lucide-react';

describe('Input', () => {
  it('should render input element', () => {
    render(<Input value="" onChange={() => {}} />);

    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  it('should display value', () => {
    render(<Input value="test value" onChange={() => {}} />);

    expect(screen.getByRole('textbox')).toHaveValue('test value');
  });

  it('should call onChange when typing', async () => {
    const handleChange = vi.fn();
    const user = userEvent.setup();

    render(<Input value="" onChange={handleChange} />);

    await user.type(screen.getByRole('textbox'), 'a');

    expect(handleChange).toHaveBeenCalled();
  });

  it('should render label when provided', () => {
    render(<Input label="Username" value="" onChange={() => {}} />);

    expect(screen.getByText('Username')).toBeInTheDocument();
  });

  it('should render placeholder when provided', () => {
    render(<Input placeholder="Enter text..." value="" onChange={() => {}} />);

    expect(screen.getByPlaceholderText('Enter text...')).toBeInTheDocument();
  });

  it('should render error message when provided', () => {
    render(<Input error="This field is required" value="" onChange={() => {}} />);

    expect(screen.getByText('This field is required')).toBeInTheDocument();
  });

  it('should have error styling when error is provided', () => {
    render(<Input error="Error" value="" onChange={() => {}} />);

    const input = screen.getByRole('textbox');
    expect(input.className).toContain('border-red-500');
  });

  it('should be disabled when disabled prop is true', () => {
    render(<Input disabled value="" onChange={() => {}} />);

    expect(screen.getByRole('textbox')).toBeDisabled();
  });

  it('should render with icon', () => {
    render(<Input icon={Search} value="" onChange={() => {}} />);

    const input = screen.getByRole('textbox');
    expect(input.className).toContain('pl-10');
  });

  it('should support different input types', () => {
    render(<Input type="email" value="" onChange={() => {}} />);

    expect(screen.getByRole('textbox')).toHaveAttribute('type', 'email');
  });

  it('should support number type', () => {
    render(<Input type="number" value="42" onChange={() => {}} />);

    expect(screen.getByRole('spinbutton')).toHaveValue(42);
  });

  it('should support min and max for number inputs', () => {
    render(<Input type="number" value="5" onChange={() => {}} min={0} max={10} />);

    const input = screen.getByRole('spinbutton');
    expect(input).toHaveAttribute('min', '0');
    expect(input).toHaveAttribute('max', '10');
  });

  it('should accept custom className', () => {
    render(<Input className="custom-class" value="" onChange={() => {}} />);

    const wrapper = screen.getByRole('textbox').closest('div')?.parentElement;
    expect(wrapper?.className).toContain('custom-class');
  });

  it('should have industrial styling', () => {
    render(<Input value="" onChange={() => {}} />);

    const input = screen.getByRole('textbox');
    expect(input.className).toContain('font-mono');
    expect(input.className).toContain('bg-slate-950');
  });
});

describe('Textarea', () => {
  it('should render textarea element', () => {
    render(<Textarea value="" onChange={() => {}} />);

    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  it('should display value', () => {
    render(<Textarea value="multiline\ntext" onChange={() => {}} />);

    expect(screen.getByRole('textbox')).toHaveValue('multiline\ntext');
  });

  it('should call onChange when typing', async () => {
    const handleChange = vi.fn();
    const user = userEvent.setup();

    render(<Textarea value="" onChange={handleChange} />);

    await user.type(screen.getByRole('textbox'), 'a');

    expect(handleChange).toHaveBeenCalled();
  });

  it('should render label when provided', () => {
    render(<Textarea label="Description" value="" onChange={() => {}} />);

    expect(screen.getByText('Description')).toBeInTheDocument();
  });

  it('should render placeholder when provided', () => {
    render(<Textarea placeholder="Enter description..." value="" onChange={() => {}} />);

    expect(screen.getByPlaceholderText('Enter description...')).toBeInTheDocument();
  });

  it('should render error message when provided', () => {
    render(<Textarea error="Description is required" value="" onChange={() => {}} />);

    expect(screen.getByText('Description is required')).toBeInTheDocument();
  });

  it('should be disabled when disabled prop is true', () => {
    render(<Textarea disabled value="" onChange={() => {}} />);

    expect(screen.getByRole('textbox')).toBeDisabled();
  });

  it('should have default rows of 4', () => {
    render(<Textarea value="" onChange={() => {}} />);

    expect(screen.getByRole('textbox')).toHaveAttribute('rows', '4');
  });

  it('should accept custom rows', () => {
    render(<Textarea rows={8} value="" onChange={() => {}} />);

    expect(screen.getByRole('textbox')).toHaveAttribute('rows', '8');
  });
});

describe('Select', () => {
  const options = [
    { value: 'option1', label: 'Option 1' },
    { value: 'option2', label: 'Option 2' },
    { value: 'option3', label: 'Option 3' },
  ];

  it('should render select element', () => {
    render(<Select value="" onChange={() => {}} options={options} />);

    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });

  it('should render all options', () => {
    render(<Select value="" onChange={() => {}} options={options} />);

    expect(screen.getByText('Option 1')).toBeInTheDocument();
    expect(screen.getByText('Option 2')).toBeInTheDocument();
    expect(screen.getByText('Option 3')).toBeInTheDocument();
  });

  it('should display selected value', () => {
    render(<Select value="option2" onChange={() => {}} options={options} />);

    expect(screen.getByRole('combobox')).toHaveValue('option2');
  });

  it('should call onChange when selection changes', async () => {
    const handleChange = vi.fn();
    const user = userEvent.setup();

    render(<Select value="option1" onChange={handleChange} options={options} />);

    await user.selectOptions(screen.getByRole('combobox'), 'option2');

    expect(handleChange).toHaveBeenCalledWith('option2');
  });

  it('should render label when provided', () => {
    render(<Select label="Category" value="" onChange={() => {}} options={options} />);

    expect(screen.getByText('Category')).toBeInTheDocument();
  });

  it('should render placeholder when provided', () => {
    render(
      <Select
        placeholder="Select an option..."
        value=""
        onChange={() => {}}
        options={options}
      />
    );

    expect(screen.getByText('Select an option...')).toBeInTheDocument();
  });

  it('should render error message when provided', () => {
    render(
      <Select error="Please select an option" value="" onChange={() => {}} options={options} />
    );

    expect(screen.getByText('Please select an option')).toBeInTheDocument();
  });

  it('should be disabled when disabled prop is true', () => {
    render(<Select disabled value="" onChange={() => {}} options={options} />);

    expect(screen.getByRole('combobox')).toBeDisabled();
  });

  it('should have industrial styling', () => {
    render(<Select value="" onChange={() => {}} options={options} />);

    const select = screen.getByRole('combobox');
    expect(select.className).toContain('font-mono');
    expect(select.className).toContain('bg-slate-950');
  });
});
