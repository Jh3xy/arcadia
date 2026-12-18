const PACKAGE_LABELS = {
  mogul: "Mogul Cipher",
  supernova: "Supernova Cipher",
};

const formContent = document.getElementById("activationFormContent");
const successContent = document.getElementById("activationSuccess");
const activationForm = document.getElementById("activateForm");
const couponInput = document.getElementById("couponCode");
const activateButton = document.getElementById("activateButton");
const statusMessage = document.getElementById("activationStatus");

let userData = null;
try {
  userData = JSON.parse(localStorage.getItem("arcadiaUser") || "null");
} catch (error) {
  console.error("[Arcadia Activate] Could not parse arcadiaUser:", error);
}

const packageKey = String(userData?.package || "")
  .trim()
  .toLowerCase();
const packageLabel = PACKAGE_LABELS[packageKey] || "";
const selectedPackageName = userData?.planName || packageLabel;

document.getElementById("selectedPackageName").textContent =
  selectedPackageName || "none selected";

couponInput.addEventListener("input", () => {
  couponInput.value = couponInput.value.toUpperCase().replace(/\s/g, "");
});

function showStatus(message) {
  statusMessage.textContent = message;
  statusMessage.hidden = false;
}

activationForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  statusMessage.hidden = true;

  if (!packageLabel) {
    showStatus("No supported package was found for this account.");
    return;
  }

  const couponCode = couponInput.value.trim().toUpperCase();
  if (!/^ACD-[A-Z0-9]{7}$/.test(couponCode)) {
    showStatus("Enter a coupon code in the format ACD-XXXXXXX.");
    couponInput.focus();
    return;
  }

  activateButton.disabled = true;
  activateButton.textContent = "Verifying...";

  try {
    const { supabase } = await import("../assets/js/supabase.js");
    const { data, error } = await supabase.rpc("verify_activation_coupon", {
      p_coupon_code: couponCode,
      p_package_key: packageKey,
    });

    if (error) {
      console.error("[Arcadia Activate] Coupon verification failed:", error);
      showStatus("We couldn't verify the code right now. Please try again.");
      return;
    }

    if (!data || typeof data.valid !== "boolean") {
      console.error("[Arcadia Activate] Unexpected verification response:", data);
      showStatus("We couldn't verify the code right now. Please try again.");
      return;
    }

    if (!data.valid) {
      showStatus(
        typeof data.message === "string"
          ? data.message
          : "This code is invalid or does not match your selected package.",
      );
      return;
    }

    document.getElementById("successPackageName").textContent =
      selectedPackageName;
    formContent.hidden = true;
    successContent.hidden = false;
  } catch (error) {
    console.error("[Arcadia Activate] Could not contact Supabase:", error);
    showStatus("We couldn't verify the code right now. Please try again.");
  } finally {
    activateButton.disabled = false;
    activateButton.textContent = "Verify Coupon";
  }
});
