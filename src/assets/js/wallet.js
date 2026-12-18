(function (global) {
  const POINT_VALUE_NAIRA = 10;
  const STORAGE_PREFIX = "arcadiaBalanceNaira:";
  const STARTING_BALANCES = {
    mogul: 20000,
    supernova: 150000,
  };

  function getPackageKey(userData) {
    return String(userData?.package || "mogul")
      .trim()
      .toLowerCase();
  }

  function getStartingBalance(userData) {
    const packageKey = getPackageKey(userData);
    if (Object.prototype.hasOwnProperty.call(STARTING_BALANCES, packageKey)) {
      return STARTING_BALANCES[packageKey];
    }

    const packageBonus = Number(userData?.packageBonus);
    return Number.isFinite(packageBonus) && packageBonus >= 0
      ? packageBonus
      : STARTING_BALANCES.mogul;
  }

  function getStorageKey(userData) {
    const identity = String(
      userData?.username || userData?.email || "demo",
    )
      .trim()
      .toLowerCase();
    return `${STORAGE_PREFIX}${encodeURIComponent(identity || "demo")}`;
  }

  function readPointsBalance(userData) {
    try {
      const saved = localStorage.getItem(getStorageKey(userData));
      if (saved === null) return 0;

      const record = JSON.parse(saved);
      const pointsBalance = Number(record?.pointsBalance);
      if (Number.isFinite(pointsBalance) && pointsBalance >= 0) {
        return pointsBalance;
      }

      console.error("[Arcadia Wallet] Invalid saved balance record:", record);
    } catch (error) {
      console.error("[Arcadia Wallet] Could not read saved balance:", error);
    }
    return 0;
  }

  function saveBalance(userData, pointsBalance, balanceNaira) {
    const record = {
      packageKey: getPackageKey(userData),
      pointsBalance,
      balanceNaira,
    };

    try {
      localStorage.setItem(getStorageKey(userData), JSON.stringify(record));
    } catch (error) {
      console.error("[Arcadia Wallet] Could not save balance:", error);
    }
  }

  function getBalanceNaira(userData) {
    const pointsBalance = readPointsBalance(userData);
    const balanceNaira =
      getStartingBalance(userData) + pointsBalance * POINT_VALUE_NAIRA;
    saveBalance(userData, pointsBalance, balanceNaira);
    return balanceNaira;
  }

  function updateFromPoints(userData, pointsBalance) {
    const totalPoints = Number(pointsBalance);
    if (!Number.isFinite(totalPoints) || totalPoints < 0) {
      console.error(
        "[Arcadia Wallet] Supabase returned an invalid points balance:",
        pointsBalance,
      );
      return null;
    }

    const balanceNaira =
      getStartingBalance(userData) + totalPoints * POINT_VALUE_NAIRA;
    saveBalance(userData, totalPoints, balanceNaira);
    return balanceNaira;
  }

  function formatNaira(amount) {
    return `₦${Number(amount).toLocaleString("en-NG")}`;
  }

  function getStartingBalanceNaira(userData) {
    return getStartingBalance(userData);
  }

  global.ArcadiaWallet = {
    formatNaira,
    getBalanceNaira,
    updateFromPoints,
    getStorageKey,
    getStartingBalanceNaira,
  };
})(window);
