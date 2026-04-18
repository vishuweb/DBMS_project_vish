import './globals.css';
import Providers from './providers';

export const metadata = {
  title: 'CDC Portal',
  description: 'Recruiter portal for placements and CDC',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
