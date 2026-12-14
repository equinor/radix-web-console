import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { Wizard } from './Wizard'

describe('Wizard form submission', () => {
  it('runs the current step and advances when its form is submitted', async () => {
    const onNext = vi.fn().mockResolvedValue(undefined)
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    render(
      <Wizard
        steps={[
          { title: 'Register', content: <input aria-label="Name" />, onNext },
          { title: 'Next step', content: <div>Next content</div> },
        ]}
      />
    )

    const form = screen.getByLabelText('Name').closest('form')
    if (!form) throw new Error('Registration form not found')
    fireEvent.submit(form)

    await waitFor(() => expect(screen.getByText('Next content')).toBeTruthy())
    expect(onNext).toHaveBeenCalledOnce()
  })
})
