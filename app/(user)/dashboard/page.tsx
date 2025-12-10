import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { redirect } from 'next/navigation';

export default async function UserDashboard() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // handled by proxy
  if (!user) return null;

  const { data: apps, error } = await supabase
    .from('applications')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Supabase Fetch Error:', error);
  } else {
    console.log('Found apps:', apps?.length);
  }

  return (
    <div>
      <div>
        <h1>
          <Button asChild>
            <Link href="/dashboard/apply">Daftar Makam Baru</Link>
          </Button>
        </h1>
      </div>

      <div className="grid gap-4">
        {apps?.map((app) => (
          <Card key={app.id}>
            <CardHeader>
              <CardTitle>{app.deceased_name}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between items-center">
                <span
                  className={`px-2 py-1 rounded text-sm ${
                    app.status === 'pending_verification'
                      ? 'bg-yellow-100 text-yellow-800'
                      : app.status === 'verified'
                      ? 'bg-blue-100 text-blue-800'
                      : app.status === 'completed'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-100'
                  }`}
                >
                  {app.status.replace('_', ' ').toUpperCase()}
                </span>
                <Link
                  href={`/dashboard/application/${app.id}`}
                  className="text-blue-600 underline text-sm"
                >
                  View Details
                </Link>
              </div>
            </CardContent>
          </Card>
        ))}
        {apps?.length === 0 && <p className="text-muted-foreground">No applications found.</p>}
      </div>
    </div>
  );
}
