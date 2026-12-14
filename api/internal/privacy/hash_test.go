package privacy

import (
	"strings"
	"testing"
	"time"
)

func TestVisitorHashRotatesDaily(t *testing.T) {
	d1 := time.Date(2026, 12, 14, 8, 0, 0, 0, time.UTC)
	d1b := time.Date(2026, 12, 14, 23, 59, 0, 0, time.UTC)
	d2 := time.Date(2026, 12, 15, 0, 1, 0, 0, time.UTC)
	a := VisitorHash("secret", "203.0.113.7", "UA", d1)
	if a != VisitorHash("secret", "203.0.113.7", "UA", d1b) {
		t.Error("same day must give same hash")
	}
	if a == VisitorHash("secret", "203.0.113.7", "UA", d2) {
		t.Error("next day must give a different hash")
	}
	if a == VisitorHash("other", "203.0.113.7", "UA", d1) {
		t.Error("secret must matter")
	}
	if strings.Contains(a, "203.0.113.7") {
		t.Error("hash leaks the IP")
	}
}
