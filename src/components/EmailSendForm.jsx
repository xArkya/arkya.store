import { useState } from 'react';
import { VStack, HStack, Input, Button, Text, useToast } from '@chakra-ui/react';
import { FaPaperPlane } from 'react-icons/fa';
import { sendEmailToStore } from '../utils/sendEmail';

// Campo de email + botón de envío: el cliente deja su mail y el mensaje
// se envía directo a la casilla de la tienda (Reply-To = mail del cliente).
export default function EmailSendForm({ subject, message, sendLabel = 'Enviar', onSent, onCancel }) {
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const handleSend = async () => {
    if (!emailValid) {
      toast({
        title: 'Email inválido',
        description: 'Escribí tu mail para poder responderte.',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }
    setSending(true);
    // Copia de respaldo: si el envío falla, el cliente puede pegarlo a mano
    try { await navigator.clipboard?.writeText(message); } catch { /* opcional */ }
    const ok = await sendEmailToStore({ from: email.trim(), subject, message });
    setSending(false);
    if (ok) {
      toast({
        title: '¡Enviado!',
        description: 'Recibimos tu mensaje y te respondemos a tu mail.',
        status: 'success',
        duration: 5000,
        isClosable: true,
        position: 'top',
      });
      onSent?.();
    } else {
      toast({
        title: 'No se pudo enviar',
        description: 'El mensaje quedó copiado: escribinos a arkya.store@gmail.com y pegalo ahí.',
        status: 'error',
        duration: 8000,
        isClosable: true,
        position: 'top',
      });
    }
  };

  return (
    <VStack w="100%" spacing={3} align="stretch">
      <Text fontSize="sm" color="whiteAlpha.800">
        Dejanos tu mail y nos llega directo — te respondemos por ahí:
      </Text>
      <Input
        type="email"
        placeholder="tu@email.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') handleSend(); }}
        color="white"
        autoFocus
      />
      <HStack spacing={3}>
        <Button
          flex={1}
          colorScheme="blue"
          leftIcon={<FaPaperPlane />}
          onClick={handleSend}
          isLoading={sending}
          loadingText="Enviando..."
        >
          {sendLabel}
        </Button>
        <Button variant="ghost" onClick={onCancel}>
          Volver
        </Button>
      </HStack>
    </VStack>
  );
}
