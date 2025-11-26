import { Metadata } from 'next';
import AddSodaForm from '@/components/ui/AddSodaForm';

export const metadata: Metadata = {
  title: 'Add a Soda | AT-Soda',
  description: 'Submit a new soda to the AT-Soda review platform',
};

export default function SubmitPage() {
  return (
    <div className="py-12">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Add a Soda
          </h1>
          <p className="text-gray-600">
            Help grow our database by adding a soda that is not already listed.
          </p>
        </div>

        <AddSodaForm />
      </div>
    </div>
  );
}
