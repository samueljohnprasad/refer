import { useRouter } from 'expo-router';
import { QuestsView } from '@/src/domains/home/ui/presentation/views/QuestsView';

export default function QuestsRoute() {
  const router = useRouter();
  return <QuestsView onBack={() => router.back()} />;
}
