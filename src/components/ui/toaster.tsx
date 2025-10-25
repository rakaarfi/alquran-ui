import { Toaster as SonnerToaster } from "sonner";

type ToasterProps = React.ComponentProps<typeof SonnerToaster>;

export function Toaster(props: ToasterProps) {
  return (
    <SonnerToaster
      position="bottom-right"
      toastOptions={{
        style: {
          background: '#1f2937', // gray-800
          color: 'white',
          border: '1px solid #374151', // gray-700
        },
      }}
      {...props}
    />
  );
}

export default Toaster;