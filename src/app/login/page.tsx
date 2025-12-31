import { LoginForm } from '@/components/auth/LoginForm';

export default function LoginPage() {
    return (
        <main className="min-h-screen flex flex-col items-center justify-center p-6">
            {/* Logo */}
            <div className="mb-8 text-center">
                <div
                    className="w-20 h-20 mx-auto mb-4 rounded-2xl flex items-center justify-center text-4xl"
                    style={{ background: 'var(--color-accent-gradient)' }}
                >
                    📊
                </div>
                <h1 className="text-2xl font-bold gradient-text">SubManager</h1>
                <p className="text-[var(--color-text-muted)] mt-1">Gestion d&apos;abonnements</p>
            </div>

            {/* Login Form */}
            <div className="w-full max-w-sm">
                <LoginForm />
            </div>
        </main>
    );
}
