import ClientOnly from '@/components/ClientOnly';
import CheckoutPage from '@/views/CheckoutPage';

// Rendered OUTSIDE the site layout – the checkout has its own header + footer.
export default function Page() {
  return (
    <ClientOnly>
      <CheckoutPage />
    </ClientOnly>
  );
}
