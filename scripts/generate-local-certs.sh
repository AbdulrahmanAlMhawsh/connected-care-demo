#!/usr/bin/env bash

set -e

# Do not replace an existing local CA or server certificate by accident.
if [ -e certs/ca/ca.key.pem ] || \
   [ -e certs/ca/ca.cert.pem ] || \
   [ -e certs/server/localhost.key.pem ] || \
   [ -e certs/server/localhost.csr.pem ] || \
   [ -e certs/server/localhost.cert.pem ]; then
  echo "Certificate files already exist. Move or remove certs yourself before running this script again."
  exit 1
fi

mkdir -p certs/ca certs/server

echo "1. Generate the CA private key"
openssl genpkey \
  -algorithm RSA \
  -pkeyopt rsa_keygen_bits:2048 \
  -out certs/ca/ca.key.pem

echo "2. Create the self-signed CA certificate"
openssl req \
  -x509 \
  -new \
  -key certs/ca/ca.key.pem \
  -config tls/ca.cnf \
  -sha256 \
  -days 3650 \
  -out certs/ca/ca.cert.pem

echo "3. Generate the server private key"
openssl genpkey \
  -algorithm RSA \
  -pkeyopt rsa_keygen_bits:2048 \
  -out certs/server/localhost.key.pem

echo "4. Create the server CSR"
openssl req \
  -new \
  -key certs/server/localhost.key.pem \
  -config tls/localhost.cnf \
  -out certs/server/localhost.csr.pem

echo "5. Sign the server certificate using the CA"
openssl x509 \
  -req \
  -in certs/server/localhost.csr.pem \
  -CA certs/ca/ca.cert.pem \
  -CAkey certs/ca/ca.key.pem \
  -CAcreateserial \
  -days 365 \
  -sha256 \
  -extfile tls/localhost.cnf \
  -extensions server_certificate \
  -out certs/server/localhost.cert.pem

echo "6. Verify the certificate"
openssl verify \
  -CAfile certs/ca/ca.cert.pem \
  -verify_hostname localhost \
  certs/server/localhost.cert.pem

echo "Certificate generation completed."
