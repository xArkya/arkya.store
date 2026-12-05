import {
  Box,
  Container,
  Stack,
  SimpleGrid,
  Text,
  Link,
  Image,
  Divider,
  IconButton,
  HStack,
  Flex,
  useColorModeValue,
} from '@chakra-ui/react';
import { FaInstagram, FaEnvelope } from 'react-icons/fa';
import { Link as RouterLink } from 'react-router-dom';

const navLinkStyle = {
  color: 'whiteAlpha.800',
  fontSize: 'sm',
  _hover: { color: 'teal.300', textDecoration: 'none' },
  transition: 'color 0.2s',
};

const SectionTitle = ({ children }) => (
  <Text
    fontSize="md"
    fontWeight="bold"
    bgGradient="linear(to-r, teal.200, teal.400)"
    bgClip="text"
    mb={4}
  >
    {children}
  </Text>
);

export default function Footer() {
  const footerBg = useColorModeValue(
    'linear-gradient(180deg, #453641 0%, #342730 100%)',
    'linear-gradient(180deg, #241521 0%, #1a1017 100%)'
  );
  return (
    <Box
      bg={footerBg}
      color="white"
      pt={16}
      pb={8}
      borderTopWidth="1px"
      borderColor="whiteAlpha.100"
    >
      <Container maxW="7xl" px={{ base: 6, md: 8 }}>
        <SimpleGrid
          columns={{ base: 1, sm: 2, lg: 4 }}
          spacing={{ base: 10, lg: 16 }}
          mb={14}
        >
          {/* Brand */}
          <Stack spacing={5} maxW="280px">
            <HStack spacing={3} align="center">
              <Image
                src="/images/logo2.webp"
                alt="Arkya Store"
                boxSize="56px"
                objectFit="contain"
                borderRadius="full"
                border="2px solid"
                borderColor="teal.400"
                boxShadow="0 0 12px rgba(99, 211, 194, 0.45)"
              />
              <Text
                fontSize="xl"
                fontWeight="bold"
                bgGradient="linear(to-r, teal.200, teal.400)"
                bgClip="text"
              >
                Arkya Store
              </Text>
            </HStack>
            <Text fontSize="sm" color="whiteAlpha.700" lineHeight="tall">
              Artbooks, Dōjinshi, Mangas, Guías, Novelas Ligeras y Revistas importados directamente desde Japón.
            </Text>
            <Text fontSize="xs" color="whiteAlpha.500">
              © {new Date().getFullYear()} Arkya Store. Todos los derechos reservados.
            </Text>
          </Stack>

          {/* Tienda */}
          <Stack align="flex-start">
            <SectionTitle>Tienda</SectionTitle>
            <Link as={RouterLink} to="/" {...navLinkStyle}>Inicio</Link>
            <Link as={RouterLink} to="/tienda" {...navLinkStyle}>Tienda</Link>
            <Link as={RouterLink} to="/catalogo" {...navLinkStyle}>Catálogo</Link>
            <Link as={RouterLink} to="/mis-me-gustas" {...navLinkStyle}>Mis Favoritos</Link>
          </Stack>

          {/* Soporte */}
          <Stack align="flex-start">
            <SectionTitle>Soporte</SectionTitle>
            <Link as={RouterLink} to="/contacto" {...navLinkStyle}>Contacto</Link>
            <Link as={RouterLink} to="/preguntas-frecuentes" {...navLinkStyle}>Preguntas Frecuentes</Link>
            <Link as={RouterLink} to="/guias" {...navLinkStyle}>Guías de Compra</Link>
            <Link as={RouterLink} to="/terminos" {...navLinkStyle}>Términos de Servicio</Link>
            <Link as={RouterLink} to="/devoluciones" {...navLinkStyle}>Política de Devoluciones</Link>
          </Stack>

          {/* Conectados */}
          <Stack align="flex-start" spacing={5}>
            <SectionTitle>Contactanos</SectionTitle>
            <Text fontSize="sm" color="whiteAlpha.700" lineHeight="tall">
              Pedidos, consultas y disponibilidad por Instagram o por email.
            </Text>
            <HStack spacing={3}>
              <IconButton
                as="a"
                href="https://instagram.com/arkya.store"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                icon={<FaInstagram />}
                size="lg"
                colorScheme="teal"
                variant="solid"
                rounded="full"
                _hover={{ transform: 'scale(1.1)', boxShadow: '0 0 15px rgba(65, 191, 169, 0.4)' }}
                transition="all 0.2s"
              />
              <IconButton
                as="a"
                href="mailto:arkya.store@gmail.com"
                aria-label="Email"
                icon={<FaEnvelope />}
                size="lg"
                colorScheme="teal"
                variant="solid"
                rounded="full"
                _hover={{ transform: 'scale(1.1)', boxShadow: '0 0 15px rgba(65, 191, 169, 0.4)' }}
                transition="all 0.2s"
              />
            </HStack>
            <Link
              href="https://instagram.com/arkya.store"
              target="_blank"
              rel="noopener noreferrer"
              fontSize="sm"
              fontWeight="semibold"
              color="teal.300"
              _hover={{ color: 'teal.200' }}
            >
              @arkya.store
            </Link>
            <Link
              href="mailto:arkya.store@gmail.com"
              fontSize="sm"
              fontWeight="semibold"
              color="teal.300"
              _hover={{ color: 'teal.200' }}
            >
              arkya.store@gmail.com
            </Link>
          </Stack>
        </SimpleGrid>

        <Divider borderColor="whiteAlpha.100" mb={6} />

        {/* Bottom bar */}
        <Flex
          direction={{ base: 'column', md: 'row' }}
          align="center"
          justify="space-between"
          gap={4}
        >
          <Text fontSize="xs" color="whiteAlpha.400">
            Hecho con pasión por Arkya. Cualquier recomendación es bienvenida.
          </Text>
          <HStack spacing={6}>
            <Link as={RouterLink} to="/terminos" fontSize="xs" color="whiteAlpha.400" _hover={{ color: 'whiteAlpha.600' }}>
              Términos
            </Link>
            <Link as={RouterLink} to="/preguntas-frecuentes" fontSize="xs" color="whiteAlpha.400" _hover={{ color: 'whiteAlpha.600' }}>
              FAQ
            </Link>
          </HStack>
        </Flex>
      </Container>
    </Box>
  );
}
