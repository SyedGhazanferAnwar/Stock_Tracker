import '@testing-library/jest-dom'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import LoginPage from '@/app/login/page'
import api from '@/services/api'

// Mock dependencies
jest.mock('next/navigation', () => ({
    useRouter: () => ({
        push: jest.fn(),
    }),
}))

jest.mock('@/services/api', () => ({
    post: jest.fn(),
}))

describe('LoginPage', () => {
    it('renders login form', () => {
        render(<LoginPage />)

        expect(screen.getByPlaceholderText('Email address')).toBeInTheDocument()
        expect(screen.getByPlaceholderText('Password')).toBeInTheDocument()
        expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument()
    })

    it('submits form with credentials', async () => {
        (api.post as jest.Mock).mockResolvedValueOnce({
            data: { token: 'fake-jwt-token' }
        })

        render(<LoginPage />)

        fireEvent.change(screen.getByPlaceholderText('Email address'), { target: { value: 'test@example.com' } })
        fireEvent.change(screen.getByPlaceholderText('Password'), { target: { value: 'password123' } })

        fireEvent.click(screen.getByRole('button', { name: /sign in/i }))

        expect(api.post).toHaveBeenCalledWith('/auth/login', {
            email: 'test@example.com',
            password: 'password123'
        })

        await waitFor(() => {
            expect(localStorage.getItem('token')).toBe('fake-jwt-token')
        })
    })
})
