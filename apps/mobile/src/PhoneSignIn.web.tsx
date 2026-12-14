import React from "react";
import { PhoneAuth } from "@dinvenn/core/src/PhoneAuth";
import { palette } from "./ui";
import type { Client } from "@dinvenn/core";
export default function PhoneSignIn(props: {
  db: Client;
  link?: boolean;
  onDone?: () => void;
}) {
  return (
    <div
      style={{
        color: palette.ink,
        fontFamily: "system-ui, sans-serif",
        width: "100%",
      }}
    >
      <PhoneAuth {...props} />
    </div>
  );
}
