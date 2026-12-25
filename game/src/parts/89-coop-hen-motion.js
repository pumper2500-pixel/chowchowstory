  let ccsHenGeometry;
  const ccsHenActions = [
    { name: "peck", min: 1.05, max: 2.05 },
    { name: "look", min: 1.2, max: 2.9 },
    { name: "scratch", min: 0.85, max: 1.45 },
    { name: "ruffle", min: 0.72, max: 0.94 },
    { name: "preen", min: 1.0, max: 1.65 },
    { name: "rest", min: 2.2, max: 4.0 },
  ];
  function ccsHenChooseAction(hen) {
    const previous = hen.action?.name, roll = Math.random();
    let choice = ccsHenActions[roll < 0.38 ? 0 : roll < 0.60 ? 1 : roll < 0.74 ? 2 : roll < 0.82 ? 3 : roll < 0.91 ? 4 : 5];
    if (choice.name === previous) choice = ccsHenActions[(ccsHenActions.indexOf(choice) + 1) % ccsHenActions.length];
    hen.action = choice;
    hen.actionT = 0;
    hen.actionDuration = choice.min + Math.random() * (choice.max - choice.min);
    hen.actionSide = Math.random() < 0.5 ? -1 : 1;
    hen.wait = hen.actionDuration;
  }
