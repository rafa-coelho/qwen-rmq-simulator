import { useTranslations } from 'next-intl';
import { Canvas } from '@/components/canvas/Canvas';

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <Canvas />
    </main>
  );
}
