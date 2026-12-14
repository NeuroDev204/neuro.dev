// Package privacy hides visitor identity in events: an event carries only a daily pseudonym.
// Raw IP and User-Agent are kept in one place, the sessions table, and erased after 30 days
// (store.ForgetIPs).
package privacy

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"time"
)

// VisitorHash is a per-day pseudonym: the HMAC key rotates with the UTC date,
// so the same visitor cannot be linked across days.
func VisitorHash(secret, ip, ua string, now time.Time) string {
	day := hmac.New(sha256.New, []byte(secret))
	day.Write([]byte(now.UTC().Format("2006-01-02")))
	h := hmac.New(sha256.New, day.Sum(nil))
	h.Write([]byte(ip + "|" + ua))
	return hex.EncodeToString(h.Sum(nil))
}
