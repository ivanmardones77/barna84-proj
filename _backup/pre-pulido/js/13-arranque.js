    window.addEventListener('beforeunload', () => { if (Game.canvas && Game.clock > 5) Game.saveGame(true); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && Game.canvas && Game.clock > 5) Game.saveGame(true); });

    window.onload = () => {
      renderCharCards();
      if (hasSave()) {
        const b = document.getElementById('btnContinue');
        if (b) b.style.display = 'inline-flex';
      }
    };
