import { useEffect, useRef, useState } from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';

import picnicConcept from '../../../assets/story-art/picnic-concept.png';
import { ActionButton } from '../../components/StoryControls';
import { ptBR } from '../../locales/pt-BR';
import { ApiClientError, catalogApi } from '../../services/api/client';
import { useAppearance } from '../../theme/AppearanceContext';
import { saveAccessToken } from './credential-store';

interface LoginScreenProps {
  onBack: () => void;
  onSignedIn: () => void;
}

export function LoginScreen({ onBack, onSignedIn }: LoginScreenProps) {
  const { width } = useWindowDimensions();
  const wide = width >= 1000;
  const { tokens } = useAppearance();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [focused, setFocused] = useState<'email' | 'password' | null>(null);
  const inFlight = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const normalizedEmail = email.trim();
  const invalidEmail = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(normalizedEmail);
  const emailError = attempted && invalidEmail ? ptBR.emailInvalid : null;
  const passwordError =
    attempted && password.length === 0 ? ptBR.passwordRequired : null;

  async function signIn() {
    if (inFlight.current) return;
    setAttempted(true);
    setError(null);
    if (invalidEmail || password.length === 0) return;
    inFlight.current = true;
    setLoading(true);
    try {
      const response = await catalogApi.login({
        email: normalizedEmail,
        password,
      });
      if (!mounted.current) return;
      await saveAccessToken(response.accessToken);
      if (mounted.current) onSignedIn();
    } catch (cause) {
      if (mounted.current)
        setError(
          cause instanceof ApiClientError &&
            (cause.code === 'INVALID_CREDENTIALS' ||
              cause.code === 'VALIDATION_ERROR')
            ? ptBR.loginInvalid
            : ptBR.loginUnavailable,
        );
    } finally {
      inFlight.current = false;
      if (mounted.current) setLoading(false);
    }
  }

  const body = { color: tokens.textMuted, fontFamily: tokens.bodyFont };
  const inputColor = {
    color: tokens.text,
    backgroundColor: tokens.surface,
    fontFamily: tokens.bodyFont,
  };
  return (
    <View style={styles.page}>
      <View style={[styles.layout, wide && styles.wideLayout]}>
        {wide && (
          <View style={styles.illustratedSide}>
            <Image
              accessible={false}
              source={picnicConcept}
              style={styles.largeArtwork}
            />
            <Text
              style={[
                styles.illustrationTitle,
                { color: tokens.text, fontFamily: tokens.headingFont },
              ]}
            >
              {ptBR.loginIllustrationHeading}
            </Text>
          </View>
        )}
        <View style={styles.form}>
          <ActionButton
            compact
            variant="soft"
            label={ptBR.backToCatalog}
            icon="arrow-left"
            onPress={onBack}
            style={styles.back}
          />
          {!wide && (
            <Image
              accessible={false}
              source={picnicConcept}
              style={styles.artwork}
            />
          )}
          <Text
            style={[
              styles.eyebrow,
              { color: tokens.accent, fontFamily: tokens.labelFont },
            ]}
          >
            {ptBR.applicationTitle}
          </Text>
          <Text
            accessibilityRole="header"
            style={[
              styles.title,
              { color: tokens.text, fontFamily: tokens.headingFont },
            ]}
          >
            {ptBR.loginInvitation}
          </Text>
          <Text style={[styles.description, body]}>
            {ptBR.loginDescription}
          </Text>
          <Text
            style={[
              styles.label,
              { color: tokens.text, fontFamily: tokens.labelFont },
            ]}
          >
            {ptBR.emailLabel}
          </Text>
          <TextInput
            accessibilityLabel={ptBR.emailLabel}
            accessibilityHint={emailError ?? undefined}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            textContentType="emailAddress"
            onChangeText={(value) => {
              setEmail(value);
              setError(null);
            }}
            value={email}
            onFocus={() => setFocused('email')}
            onBlur={() => setFocused(null)}
            placeholder={ptBR.loginEmailPlaceholder}
            placeholderTextColor={tokens.textMuted}
            style={[
              styles.input,
              inputColor,
              {
                borderColor: emailError
                  ? tokens.error
                  : focused === 'email'
                    ? tokens.focus
                    : 'transparent',
              },
            ]}
          />
          {emailError && (
            <Text
              accessibilityRole="alert"
              style={[styles.validation, { color: tokens.error }]}
            >
              {emailError}
            </Text>
          )}
          <Text
            style={[
              styles.label,
              { color: tokens.text, fontFamily: tokens.labelFont },
            ]}
          >
            {ptBR.passwordLabel}
          </Text>
          <View
            style={[
              styles.passwordField,
              {
                backgroundColor: tokens.surface,
                borderColor: passwordError
                  ? tokens.error
                  : focused === 'password'
                    ? tokens.focus
                    : 'transparent',
              },
            ]}
          >
            <TextInput
              accessibilityLabel={ptBR.passwordLabel}
              accessibilityHint={passwordError ?? undefined}
              autoComplete="current-password"
              textContentType="password"
              autoCapitalize="none"
              autoCorrect={false}
              onChangeText={(value) => {
                setPassword(value);
                setError(null);
              }}
              onSubmitEditing={() => void signIn()}
              secureTextEntry={!showPassword}
              value={password}
              returnKeyType="go"
              onFocus={() => setFocused('password')}
              onBlur={() => setFocused(null)}
              placeholder={ptBR.loginPasswordPlaceholder}
              placeholderTextColor={tokens.textMuted}
              style={[
                styles.passwordInput,
                { color: tokens.text, fontFamily: tokens.bodyFont },
              ]}
            />
            <ActionButton
              compact
              variant="soft"
              label={showPassword ? ptBR.hidePassword : ptBR.showPassword}
              icon={showPassword ? 'eye-off' : 'eye'}
              iconOnly
              onPress={() => setShowPassword((current) => !current)}
              style={styles.visibility}
            />
          </View>
          {passwordError && (
            <Text
              accessibilityRole="alert"
              style={[styles.validation, { color: tokens.error }]}
            >
              {passwordError}
            </Text>
          )}
          {error && (
            <Text
              accessibilityRole="alert"
              style={[
                styles.description,
                { color: tokens.error, fontFamily: tokens.bodyFont },
              ]}
            >
              {error}
            </Text>
          )}
          <ActionButton
            label={loading ? ptBR.loginLoading : ptBR.signIn}
            icon="arrow-right"
            disabled={loading}
            onPress={() => void signIn()}
          />
          {loading && (
            <Text accessibilityLiveRegion="polite" style={body}>
              {ptBR.loginLoading}
            </Text>
          )}
          <ActionButton
            variant="soft"
            label={ptBR.browsePublicCatalog}
            icon="book"
            onPress={onBack}
          />
          <Text style={[styles.closing, body]}>{ptBR.loginClosing}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    padding: 24,
    paddingBottom: 40,
    flexGrow: 1,
    justifyContent: 'center',
  },
  layout: { width: '100%', maxWidth: 1120, alignSelf: 'center', gap: 64 },
  wideLayout: { flexDirection: 'row', alignItems: 'center' },
  illustratedSide: { flex: 1, gap: 28 },
  largeArtwork: {
    width: '100%',
    height: 460,
    borderTopLeftRadius: 220,
    borderTopRightRadius: 220,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  illustrationTitle: { fontSize: 40, lineHeight: 46 },
  form: { flex: 1, minWidth: 0, gap: 16 },
  back: { alignSelf: 'flex-start' },
  artwork: {
    width: '100%',
    height: 160,
    borderTopLeftRadius: 90,
    borderTopRightRadius: 90,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  eyebrow: { fontSize: 12, letterSpacing: 1.2, textTransform: 'uppercase' },
  title: { fontSize: 34, lineHeight: 40 },
  description: { fontSize: 16, lineHeight: 24 },
  label: { fontSize: 15 },
  input: {
    outlineWidth: 0,
    borderWidth: 2,
    borderRadius: 20,
    minHeight: 54,
    fontSize: 16,
    paddingHorizontal: 16,
  },
  passwordField: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderRadius: 20,
    paddingRight: 4,
  },
  passwordInput: {
    borderWidth: 0,
    outlineWidth: 0,
    backgroundColor: 'transparent',
    flex: 1,
    minWidth: 0,
    minHeight: 54,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  visibility: { maxWidth: 110 },
  validation: { fontSize: 14, lineHeight: 20 },
  closing: { fontSize: 14, lineHeight: 21 },
});
