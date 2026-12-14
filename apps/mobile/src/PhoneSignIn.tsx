// SMS er foreløpig for nettsiden/PWA-en. Ingen reCAPTCHA kjøres i Expo Go.
import React from "react";
import { View } from "react-native";
import type { Client } from "@dinvenn/core";
export default function PhoneSignIn(_props: {
  db: Client;
  link?: boolean;
  onDone?: () => void;
}) {
  return <View />;
}
