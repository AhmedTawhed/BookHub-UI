const USER_ID_CLAIM = 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier';
const NAME_CLAIM = 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name';
const EMAIL_CLAIM = 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress';
const ROLE_CLAIM = 'http://schemas.microsoft.com/ws/2008/06/identity/claims/role';

export function decodeJwt(token: string): Record<string, string> {
  try {
    const payload = token.split('.')[1];
    const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(decoded);
  } catch {
    return {};
  }
}

export function getClaimsFromToken(token: string) {
  const decoded = decodeJwt(token);
  return {
    userId: decoded[USER_ID_CLAIM] || '',
    userName: decoded[NAME_CLAIM] || '',
    email: decoded[EMAIL_CLAIM] || '',
    role: decoded[ROLE_CLAIM] || ''
  };
}
