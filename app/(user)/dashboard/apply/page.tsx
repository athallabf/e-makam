import { ApplicationForm } from '@/components/application-form';

export default function ApplyPage() {
  return (
    <div className="py-8 px-4">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight">Pendaftaran Makam Baru</h1>
        <p className="text-muted-foreground mt-2">
          Silakan lengkapi data di bawah ini untuk mengajukan permohonan lahan makam.
        </p>
      </div>
      <ApplicationForm />
    </div>
  );
}
