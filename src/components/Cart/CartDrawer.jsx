import React, { useState } from 'react';
import {
  Drawer,
  DrawerBody,
  DrawerFooter,
  DrawerHeader,
  DrawerOverlay,
  DrawerContent,
  DrawerCloseButton,
  Button,
  VStack,
  HStack,
  Text,
  Image,
  Flex,
  IconButton,
  Box,
  Divider,
  Badge,
  useToast,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  useDisclosure,
  List,
  ListItem,
  ListIcon,
  Input,
  InputGroup,
  InputRightElement
} from '@chakra-ui/react';
import { FaTrash, FaInstagram, FaClipboard, FaCheckCircle, FaExclamationCircle, FaTag, FaTimes, FaShieldAlt, FaPlane, FaStore, FaTruck, FaCalendarAlt, FaEnvelope } from 'react-icons/fa';
import { useCart } from '../../context/useCart';
import EmailSendForm from '../EmailSendForm';
import { Link as RouterLink } from 'react-router-dom';
import { validateCoupon } from '../../data/coupons';
import { products } from '../../data/products';
import { getProductSlug } from '../../utils/slugify';

const CART_PLACEHOLDER_IMAGE = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="80" height="80" fill="none"><rect width="80" height="80" rx="10" fill="#F1F1F1"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="Arial, sans-serif" font-size="10" fill="#666666">Sin imagen</text></svg>'
)} `;

const CartDrawer = ({ isOpen, onClose }) => {
  const { cart, removeFromCart, clearCart, cartTotal, productsCache, appliedCoupon, couponDiscount, applyCoupon, removeCoupon, finalTotal } = useCart();
  const toast = useToast();
  const { isOpen: isInstructionsOpen, onOpen: onInstructionsOpen, onClose: onInstructionsClose } = useDisclosure();
  const [couponCode, setCouponCode] = useState('');
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);
  const [showEmailForm, setShowEmailForm] = useState(false);

  // Método de entrega: 'retiro' (Monte Castro), 'retro' (Retro Market,
  // solo hasta el 7/11/2026) o 'envio' (Correo Argentino)
  const [deliveryMethod, setDeliveryMethod] = useState(null);
  const [shippingLocalidad, setShippingLocalidad] = useState('');
  const [shippingCP, setShippingCP] = useState('');

  const showRetroMarket = Date.now() <= new Date('2026-11-07T23:59:59-03:00').getTime();

  const deliveryValid =
    deliveryMethod === 'retiro' ||
    (deliveryMethod === 'retro' && showRetroMarket) ||
    (deliveryMethod === 'envio' && shippingLocalidad.trim() !== '' && shippingCP.trim() !== '');
  
  // Color mode values
  const bgColor = 'arkya.surface';
  const textColor = 'gray.100';
  const borderColor = 'gray.700';
  const itemBgColor = 'whiteAlpha.100';
  const modalBgColor = 'arkya.surface';
  const modalTextColor = 'gray.100';
  const modalHighlightColor = 'brand.300';
  const deliveryHintColor = 'gray.400';
  
  // Función para generar el mensaje del pedido (Instagram o email)
  const generateOrderMessage = () => {
    if (cart.length === 0) return '';
    
    const isSingle = cart.length === 1;
    let message = isSingle
      ? 'Hola! Me interesa el siguiente producto:\n'
      : 'Hola! Me interesan los siguientes productos:\n';
    message += '━━━━━━━━━━━━━━━━━━━━\n\n';
    
    cart.forEach((item, index) => {
      const itemSlug = getProductSlug(item);
      const liveProduct = products.find((p) => p.id === item.id);
      const oosFlag = liveProduct && liveProduct.inStock === false ? ' ⚠️ SIN STOCK' : '';
      message += `${index + 1}. ${item.name}${oosFlag}\n`;
      message += `   $${Math.round(item.price).toLocaleString()}\n`;
      message += `   https://arkya.store/product/${itemSlug}\n\n`;
    });
    
    message += '━━━━━━━━━━━━━━━━━━━━\n';
    
    if (appliedCoupon) {
      message += `🎟️ Cupón ${appliedCoupon.code}: -$${Math.round(couponDiscount).toLocaleString()}\n`;
      message += `━━━━━━━━━━━━━━━━━━━━\n`;
      message += `TOTAL: $${Math.round(finalTotal).toLocaleString()}`;
    } else {
      message += `TOTAL: $${Math.round(cartTotal).toLocaleString()}`;
    }

    if (deliveryMethod === 'envio') {
      message += `\n\n━━━━━━━━━━━━━━━━━━━━\n`;
      message += `📦 ENVÍO POR CORREO ARGENTINO\n`;
      message += `Localidad: ${shippingLocalidad.trim()}\n`;
      message += `Código Postal: ${shippingCP.trim()}`;
    } else if (deliveryMethod === 'retiro') {
      message += `\n\n━━━━━━━━━━━━━━━━━━━━\n`;
      message += `📍 RETIRO POR MONTE CASTRO`;
    } else if (deliveryMethod === 'retro') {
      message += `\n\n━━━━━━━━━━━━━━━━━━━━\n`;
      message += `📍 RETIRO EN RETRO MARKET (evento hasta el 7/11)`;
    }

    return message;
  };
  
  // Función para aplicar cupón
  const handleApplyCoupon = () => {
    if (!couponCode.trim()) {
      toast({
        title: "Ingresa un cupón",
        description: "Por favor ingresa un código de cupón válido",
        status: "warning",
        duration: 3000,
        isClosable: true,
        position: "top"
      });
      return;
    }
    
    setIsApplyingCoupon(true);
    
    const validation = validateCoupon(couponCode, cartTotal);
    
    if (validation.valid) {
      applyCoupon(validation.coupon, validation.discount);
      toast({
        title: "¡Cupón aplicado!",
        description: `Descuento de $${validation.discount.toLocaleString()} aplicado`,
        status: "success",
        duration: 3000,
        isClosable: true,
        position: "top"
      });
      setCouponCode('');
    } else {
      toast({
        title: "Cupón inválido",
        description: validation.message,
        status: "error",
        duration: 3000,
        isClosable: true,
        position: "top"
      });
    }
    
    setIsApplyingCoupon(false);
  };
  
  // Función para remover cupón
  const handleRemoveCoupon = () => {
    removeCoupon();
    toast({
      title: "Cupón removido",
      status: "info",
      duration: 2000,
      isClosable: true,
      position: "top"
    });
  };
  
  // Función para abrir el modal instructivo
  const handleBuyClick = () => {
    // Cerrar el drawer antes de abrir el modal: con dos overlays anidados,
    // el scroll-lock queda en el drawer y bloquea el scroll del modal en táctil
    onClose();
    onInstructionsOpen();
  };

  // Al cerrar el modal sin comprar, volver al carrito
  const handleInstructionsCancel = () => {
    setShowEmailForm(false);
    onInstructionsClose();
    window.dispatchEvent(new CustomEvent('open-cart'));
  };

  // Función para copiar el mensaje y abrir Instagram
  const handleCopyAndOpenInstagram = async () => {
    try {
      const message = generateOrderMessage();
      
      // Usar la API moderna del Clipboard
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(message);
      } else {
        // Fallback para navegadores que no soportan la API moderna
        const textArea = document.createElement("textarea");
        textArea.value = message;
        textArea.style.position = "fixed";
        textArea.style.opacity = "0";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      
      // Mostrar notificación de éxito
      toast({
        title: "¡Mensaje copiado!",
        description: "El resumen de tu carrito ha sido copiado. Pégalo en el chat de Instagram.",
        status: "success",
        duration: 5000,
        isClosable: true,
        position: "top"
      });
      
      // Cerrar modal y drawer
      onInstructionsClose();
      onClose();
      
      // Abrir Instagram después de un breve retraso
      setTimeout(() => {
        window.open("https://ig.me/m/arkya.store", "_blank");
      }, 500);
    } catch (err) {
      console.error('Error al copiar:', err);
      toast({
        title: "Error",
        description: "No se pudo copiar el mensaje. Por favor, inténtalo de nuevo.",
        status: "error",
        duration: 5000,
        isClosable: true,
        position: "top"
      });
    }
  };

  // Al terminar de enviar el pedido por email, cerrar modal y drawer
  const handleEmailSent = () => {
    setShowEmailForm(false);
    onInstructionsClose();
    onClose();
  };

  return (
    <>
      <Drawer isOpen={isOpen} placement="right" onClose={onClose} size="md">
        <DrawerOverlay />
        <DrawerContent bg={bgColor}>
          <DrawerCloseButton color={textColor} />
          <DrawerHeader borderBottomWidth="1px" borderColor={borderColor} color={textColor}>
            Tu Carrito de Compras
            {cart.length > 0 && (
              <Badge ml={2} colorScheme="brand" fontSize="sm">
                {cart.length} {cart.length === 1 ? 'producto' : 'productos'}
              </Badge>
            )}
          </DrawerHeader>

          <DrawerBody>
            {cart.length === 0 ? (
              <Flex direction="column" align="center" justify="center" h="100%">
                <Text color={textColor} fontSize="lg" mb={4}>Tu carrito está vacío</Text>
                <Button variant="outline" onClick={onClose}>
                  Seguir comprando
                </Button>
              </Flex>
            ) : (
              <VStack spacing={4} align="stretch" divider={<Divider />}>
                {cart.some((item) => {
                  const live = products.find((p) => p.id === item.id);
                  return live && live.inStock === false;
                }) && (
                  <Flex
                    align="center"
                    gap={2}
                    bg="red.900"
                    color="red.100"
                    borderRadius="md"
                    px={3}
                    py={2}
                    fontSize="sm"
                  >
                    <FaExclamationCircle />
                    <Text>
                      Algún producto del carrito ya no tiene stock. Te confirmamos
                      disponibilidad por Instagram o email.
                    </Text>
                  </Flex>
                )}
                {cart.map((item) => {
                  const resolveImage = () => {
                    if (!item) return CART_PLACEHOLDER_IMAGE;

                    if (item.image && typeof item.image === 'string') {
                      if (item.image.startsWith('data:')) {
                        return item.image;
                      }

                      if (item.image.startsWith('http')) {
                        return item.image;
                      }

                      if (item.image.startsWith('img_')) {
                        const cachedImage = productsCache?.[item.id]?.image;
                        if (cachedImage) {
                          return cachedImage;
                        }
                      } else {
                        return item.image;
                      }
                    }

                    const cachedImage = productsCache?.[item.id]?.image;
                    if (cachedImage) {
                      return cachedImage;
                    }

                    return CART_PLACEHOLDER_IMAGE;
                  };

                  const imageSrc = resolveImage();
                  const liveProduct = products.find((p) => p.id === item.id);
                  const outOfStock = liveProduct && liveProduct.inStock === false;

                  return (
                    <Box key={item.id} p={3} borderRadius="md" bg={itemBgColor}>
                      <Flex align="stretch" gap={3}>
                        <RouterLink to={`/product/${getProductSlug(item)}/`} style={{ display: 'flex' }} onClick={onClose}>
                          <Image
                            src={imageSrc}
                            alt={item.name}
                            boxSize="80px"
                            objectFit="cover"
                            borderRadius="md"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = CART_PLACEHOLDER_IMAGE;
                            }}
                          />
                        </RouterLink>
                        <Flex flex="1" direction="column" justify="space-between">
                          <RouterLink to={`/product/${getProductSlug(item)}/`} onClick={onClose}>
                            <Text fontWeight="bold" color={textColor} _hover={{ textDecoration: 'underline' }}>
                              {item.name}
                            </Text>
                          </RouterLink>
                          {outOfStock && (
                            <Badge colorScheme="red" variant="solid" w="fit-content" fontSize="2xs">
                              Sin stock
                            </Badge>
                          )}
                          {item.isOnOffer && item.discountPercentage > 0 ? (
                            <VStack align="start" spacing={0}>
                              <Text color={textColor} fontWeight="bold">
                                ${Math.round(item.price).toLocaleString()}
                              </Text>
                              <Text color="whiteAlpha.500" fontSize="sm" textDecoration="line-through">
                                ${Math.round(item.price / (1 - item.discountPercentage / 100)).toLocaleString()}
                              </Text>
                            </VStack>
                          ) : (
                            <Text color={textColor}>${Math.round(item.price).toLocaleString()}</Text>
                          )}
                          <Flex justify="flex-end" align="center" w="100%">
                            <IconButton
                              icon={<FaTrash />}
                              size="xs"
                              aria-label="Remove item"
                              onClick={() => removeFromCart(item.id)}
                            />
                          </Flex>
                        </Flex>
                      </Flex>
                    </Box>
                  );
                })}
              </VStack>
            )}
          </DrawerBody>

          {cart.length > 0 && (
            <DrawerFooter borderTopWidth="1px" borderColor={borderColor} flexDirection="column" gap={3}>
              {/* Campo de cupón */}
              {!appliedCoupon ? (
                <VStack w="100%" spacing={2}>
                  <InputGroup size="sm">
                    <Input
                      placeholder="Código de cupón"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      onKeyPress={(e) => e.key === 'Enter' && handleApplyCoupon()}
                      color={textColor}
                    />
                    <InputRightElement width="4.5rem">
                      <Button
                        h="1.75rem"
                        size="sm"
                        onClick={handleApplyCoupon}
                        isLoading={isApplyingCoupon}
                        colorScheme="brand"
                      >
                        Aplicar
                      </Button>
                    </InputRightElement>
                  </InputGroup>
                </VStack>
              ) : (
                <Flex
                  w="100%"
                  bg="green.50"
                  _dark={{ bg: "green.900" }}
                  p={2}
                  borderRadius="md"
                  align="center"
                  justify="space-between"
                >
                  <HStack>
                    <FaTag color="green" />
                    <Text fontSize="sm" fontWeight="bold" color="green.700" _dark={{ color: "green.200" }}>
                      {appliedCoupon.code} - {appliedCoupon.discountPercentage}% OFF
                    </Text>
                  </HStack>
                  <IconButton
                    icon={<FaTimes />}
                    size="xs"
                    variant="ghost"
                    colorScheme="red"
                    onClick={handleRemoveCoupon}
                    aria-label="Remover cupón"
                  />
                </Flex>
              )}
              
              {/* Resumen de precios */}
              <VStack w="100%" spacing={2}>

                {appliedCoupon && (
                  <Flex w="100%" justify="space-between" color="green.600" _dark={{ color: "green.300" }}>
                    <Text>Descuento ({appliedCoupon.discountPercentage}%):</Text>
                    <Text>-${Math.round(couponDiscount).toLocaleString()}</Text>
                  </Flex>
                )}
                <Divider />
                <Flex w="100%" justify="space-between">
                  <Text fontWeight="bold" fontSize="lg" color={textColor}>Total:</Text>
                  <Text fontWeight="bold" fontSize="lg" color={textColor}>${Math.round(finalTotal).toLocaleString()}</Text>
                </Flex>
              </VStack>
              
              {/* Badges de confianza */}
              <Flex
                w="100%"
                justify="center"
                gap={6}
                py={2.5}
                px={3}
                borderRadius="lg"
                bg="whiteAlpha.100"
              >
                <HStack spacing={2}>
                  <FaShieldAlt color="#68D391" size={16} />
                  <Text fontSize="sm" color="green.200" fontWeight="medium">
                    Compra segura
                  </Text>
                </HStack>
                <HStack spacing={2}>
                  <FaPlane color="#F6AD55" size={16} />
                  <Text fontSize="sm" color="orange.200" fontWeight="medium">
                    Importado desde Japón
                  </Text>
                </HStack>
              </Flex>

              <HStack spacing={4} w="100%">
                <Button
                  variant="outline"
                  onClick={clearCart}
                  size="sm"
                  color="white"
                  borderColor="whiteAlpha.400"
                  _hover={{ bg: 'whiteAlpha.100' }}
                >
                  Vaciar carrito
                </Button>
                <Button
                  bg="teal.400"
                  color="white"
                  onClick={handleBuyClick}
                  flex="1"
                  _hover={{
                    bg: 'teal.500',
                    transform: 'translateY(-2px)',
                    boxShadow: 'md',
                  }}
                >
                  Realizar pedido
                </Button>
              </HStack>
            </DrawerFooter>
          )}
        </DrawerContent>
      </Drawer>

      {/* Modal de instrucciones para compra por Instagram */}
      <Modal isOpen={isInstructionsOpen} onClose={handleInstructionsCancel} isCentered size={{ base: 'lg', md: 'xl' }} scrollBehavior="inside">
        <ModalOverlay />
        <ModalContent bg={modalBgColor} color={modalTextColor} mx={4}>
          <ModalHeader fontSize="2xl" fontWeight="bold" pb={2}>
            Realizar pedido
          </ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <VStack spacing={5} align="stretch">
              <Text fontSize="md" color={'gray.300'}>
                Estás a punto de realizar tu compra. Podés enviarnos el pedido por Instagram o por email (arkya.store@gmail.com), lo que te quede más cómodo:
              </Text>

              {/* Método de entrega */}
              <Box
                bg={'whiteAlpha.100'}
                p={4}
                borderRadius="lg"
                borderWidth="1px"
                borderColor={'whiteAlpha.200'}
              >
                <Text fontWeight="bold" mb={3} fontSize="md" color={modalHighlightColor}>
                  📦 ¿Cómo querés recibir tu pedido?
                </Text>
                <HStack spacing={3} align="stretch">
                  <Button
                    flex="1"
                    height="auto"
                    py={3}
                    flexDirection="column"
                    gap={1}
                    whiteSpace="normal"
                    variant={deliveryMethod === 'retiro' ? 'solid' : 'outline'}
                    colorScheme={deliveryMethod === 'retiro' ? 'brand' : 'gray'}
                    onClick={() => setDeliveryMethod('retiro')}
                  >
                    <FaStore />
                    Retiro por Monte Castro
                  </Button>
                  <Button
                    flex="1"
                    height="auto"
                    py={3}
                    flexDirection="column"
                    gap={1}
                    whiteSpace="normal"
                    variant={deliveryMethod === 'envio' ? 'solid' : 'outline'}
                    colorScheme={deliveryMethod === 'envio' ? 'brand' : 'gray'}
                    onClick={() => setDeliveryMethod('envio')}
                  >
                    <FaTruck />
                    Envío por Correo Argentino
                  </Button>
                </HStack>

                {showRetroMarket && (
                  <Button
                    mt={3}
                    w="100%"
                    height="auto"
                    py={3}
                    whiteSpace="normal"
                    variant={deliveryMethod === 'retro' ? 'solid' : 'outline'}
                    colorScheme={deliveryMethod === 'retro' ? 'teal' : 'gray'}
                    onClick={() => setDeliveryMethod('retro')}
                    leftIcon={<FaCalendarAlt />}
                  >
                    Retiro en Retro Market
                    <Badge ml={2} colorScheme="teal" variant={deliveryMethod === 'retro' ? 'solid' : 'subtle'}>
                      ¡Solo hasta el 7/11!
                    </Badge>
                  </Button>
                )}

                {deliveryMethod === 'envio' && (
                  <VStack mt={3} spacing={2}>
                    <Input
                      placeholder="Localidad (ej: La Plata)"
                      value={shippingLocalidad}
                      onChange={(e) => setShippingLocalidad(e.target.value)}
                      size="sm"
                      color={modalTextColor}
                    />
                    <Input
                      placeholder="Código postal (ej: 1900)"
                      value={shippingCP}
                      onChange={(e) => setShippingCP(e.target.value)}
                      size="sm"
                      color={modalTextColor}
                    />
                    <Text fontSize="xs" color={deliveryHintColor} alignSelf="start">
                      Con tu localidad y CP te cotizamos el envío por Instagram o email.
                    </Text>
                  </VStack>
                )}

                {deliveryMethod === 'retiro' && (
                  <Text mt={3} fontSize="xs" color={deliveryHintColor}>
                    Coordinamos día y horario por Instagram o email una vez hecho el pedido.
                  </Text>
                )}

                {deliveryMethod === 'retro' && (
                  <Text mt={3} fontSize="xs" color={deliveryHintColor}>
                    Lo retirás en nuestro stand de Retro Market. Coordinamos por Instagram o email una vez hecho el pedido.
                  </Text>
                )}
              </Box>

              <List spacing={4}>
                <ListItem display="flex" alignItems="flex-start">
                  <ListIcon as={FaClipboard} color={modalHighlightColor} mt={1} fontSize="xl" />
                  <Box flex="1">
                    <Text fontWeight="semibold" mb={1}>Paso 1: Copiar mensaje</Text>
                    <Text fontSize="sm" color={'gray.400'}>
                      Al hacer clic en Instagram o Email, el mensaje con tu pedido se copiará automáticamente (por email además se envía directo a nuestra casilla).
                    </Text>
                  </Box>
                </ListItem>
                <ListItem display="flex" alignItems="flex-start">
                  <ListIcon as={FaInstagram} color={modalHighlightColor} mt={1} fontSize="xl" />
                  <Box flex="1">
                    <Text fontWeight="semibold" mb={1}>Paso 2: Elegí cómo enviarlo</Text>
                    <Text fontSize="sm" color={'gray.400'}>
                      Instagram abre el chat de @arkya.store en una nueva pestaña; Email te pide tu mail y envía el pedido directo desde acá.
                    </Text>
                  </Box>
                </ListItem>
                <ListItem display="flex" alignItems="flex-start">
                  <ListIcon as={FaCheckCircle} color={modalHighlightColor} mt={1} fontSize="xl" />
                  <Box flex="1">
                    <Text fontWeight="semibold" mb={1}>Paso 3: Enviar</Text>
                    <Text fontSize="sm" color={'gray.400'}>
                      En Instagram pegá el mensaje (Ctrl+V en PC o Cmd+V en MAC); por email no tenés que hacer nada más, nos llega automáticamente.
                    </Text>
                  </Box>
                </ListItem>
              </List>
              
              <Box 
                bg={'whiteAlpha.100'} 
                p={4} 
                borderRadius="lg" 
                borderWidth="1px"
                borderColor={'whiteAlpha.200'}
              >
                <Text fontWeight="bold" mb={3} fontSize="md" color={modalHighlightColor}>
                  📋 Vista previa del mensaje:
                </Text>
                <Box 
                  bg={'gray.800'} 
                  p={3} 
                  borderRadius="md"
                  fontSize="sm"
                  fontFamily="monospace"
                  whiteSpace="pre-wrap"
                  maxH="200px"
                  overflowY="auto"
                  css={{
                    '&::-webkit-scrollbar': {
                      width: '8px',
                    },
                    '&::-webkit-scrollbar-track': {
                      background: '#1a202c',
                    },
                    '&::-webkit-scrollbar-thumb': {
                      background: '#4a5568',
                      borderRadius: '4px',
                    },
                    '&::-webkit-scrollbar-thumb:hover': {
                      background: '#718096',
                    },
                  }}
                >
                  {generateOrderMessage()}
                </Box>
              </Box>
            </VStack>
          </ModalBody>
          <ModalFooter flexDirection="column" alignItems="center" gap={3} pt={0}>
            {showEmailForm ? (
              <EmailSendForm
                subject="Pedido - Arkya Store"
                message={generateOrderMessage()}
                sendLabel="Enviar pedido"
                onCancel={() => setShowEmailForm(false)}
                onSent={handleEmailSent}
              />
            ) : (
              <>
                <Flex direction={{ base: 'column', sm: 'row' }} gap={3} w="100%">
                  <Button
                    bg="teal.400"
                    color="white"
                    size="lg"
                    flex={1}
                    whiteSpace="normal"
                    h="auto"
                    minH={12}
                    py={2}
                    leftIcon={<FaInstagram />}
                    onClick={handleCopyAndOpenInstagram}
                    isDisabled={!deliveryValid}
                    _hover={{
                      bg: 'teal.500',
                      transform: 'translateY(-2px)',
                      boxShadow: 'xl',
                    }}
                  >
                    {deliveryValid ? 'Copiar y abrir Instagram' : 'Elegí método de entrega'}
                  </Button>
                  <Button
                    colorScheme="blue"
                    size="lg"
                    flex={1}
                    whiteSpace="normal"
                    h="auto"
                    minH={12}
                    py={2}
                    leftIcon={<FaEnvelope />}
                    onClick={() => setShowEmailForm(true)}
                    isDisabled={!deliveryValid}
                    _hover={{
                      transform: 'translateY(-2px)',
                      boxShadow: 'xl',
                    }}
                  >
                    Enviar por Email
                  </Button>
                </Flex>
                <Button
                  variant="ghost"
                  size="md"
                  onClick={handleInstructionsCancel}
                >
                  Cancelar
                </Button>
              </>
            )}
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
};

export default CartDrawer;
