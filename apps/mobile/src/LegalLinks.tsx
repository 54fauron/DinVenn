import { Linking, Pressable, Text, View } from "react-native";
import { getLanguage, legalPath, policiesReady, t } from "@dinvenn/core";
import { ui } from "./ui";
export function LegalLinks() {
  const pages = policiesReady()
    ? (["privacy", "terms", "contact"] as const)
    : (["contact"] as const);
  return (
    <View
      style={{
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 16,
        paddingVertical: 18,
      }}
    >
      {pages.map((page) => (
        <Pressable
          key={page}
          accessibilityRole="link"
          onPress={() =>
            void Linking.openURL(
              `https://dinvenn.app${legalPath(page, getLanguage())}`,
            )
          }
        >
          <Text style={ui.link}>
            {t(
              { privacy: "Personvern", terms: "Vilkår", contact: "Kontakt" }[
                page
              ],
            )}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
export function RegistrationLegal() {
  if (!policiesReady()) return null;
  return (
    <View>
      <Text style={ui.muted}>
        {t(
          "Når du oppretter konto, godtar du vilkårene. Les også hvordan vi behandler personopplysninger.",
        )}
      </Text>
      <LegalLinks />
    </View>
  );
}
