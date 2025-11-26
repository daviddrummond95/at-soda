import { SignUp } from '@clerk/nextjs';

export default function SignUpPage() {
  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center py-12 px-4">
      <SignUp
        appearance={{
          elements: {
            formButtonPrimary: 'bg-amber-600 hover:bg-amber-700',
            footerActionLink: 'text-amber-600 hover:text-amber-700',
          },
        }}
      />
    </div>
  );
}
