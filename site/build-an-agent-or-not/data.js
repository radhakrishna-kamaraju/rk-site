// Build an agent or not The questions and the rules that turn answers into a verdict.
// Read by build-an-agent-or-not/index.html (in the browser) and scripts/build-knowledge.js
// (the "Ask this site" assistant), so both always describe the same checklist.
//
// The criteria follow the public article "How Anthropic's engineers turn ideas into
// AI agents" (claude.com, 2026). The wording, scoring and thresholds are my own.
//
// Each question: [key, short name, question, hint]. Answers are stored as one letter
// per question, in this order, in the share link (?v=...), so never reorder questions;
// add new ones at the end of a section and bump VERSION.
window.AGENTCHECK = {
  version: 1,
  source: {
    title: "How Anthropic's engineers turn ideas into AI agents",
    href: "https://claude.com/resources/articles/how-anthropics-engineers-turn-ideas-into-ai-agents"
  },
  sections: [
    {
      id: "simpler", label: "STEP 1 OF 4", title: "Could something simpler do the job?",
      intro: "Rule out the simpler options first. Answer for the whole job: pick Partly when only some steps fit.",
      answers: [["y", "Yes, all of it"], ["p", "Partly"], ["n", "No"]],
      questions: [
        ["tool", "Existing tool", "Does a product you already have, or can buy, already do this?", "A SaaS tool, a feature in software you pay for, or an off-the-shelf AI assistant.", "Use the existing tool. Buying or switching on a feature is cheaper than building and maintaining an agent."],
        ["code", "Plain code", "Once the rules are written down, could a script or a workflow tool do every step?", "If every decision follows a fixed rule, it is deterministic: code, a spreadsheet formula or an if-this-then-that flow.", "Write the rules down and automate them with code or a workflow tool. A common failure is building an agent for work that turns out to be fully deterministic once the rules are on paper."],
        ["call", "One AI call", "Is it one pass: one input in, one label, extraction or summary out?", "For example, sort each email into a category, or pull five fields out of a document.", "Use a single model call (a prompt with a fixed output format) inside your existing flow. No loop, no tools, no agent."],
        ["ml", "Prediction model", "Is the core job predicting a number or a label from past data?", "Forecasts, risk scores, anomaly detection, demand planning.", "Use a classic machine-learning model trained on your history. It is cheaper per case and easier to measure."],
        ["opt", "Optimisation solver", "Is the core job finding the best plan under constraints?", "Shift schedules, routes, production sequencing, allocating budget.", "Use an optimisation (OR) solver. It finds provably good plans; an agent would only guess at them."]
      ]
    },
    {
      id: "shape", label: "STEP 2 OF 4", title: "Can an agent do this work well?",
      intro: "Agent-shaped work spans several steps, needs judgment, and ends in something you can check.",
      answers: [["y", "Yes"], ["p", "Partly"], ["n", "No"]],
      questions: [
        ["orch", "Several steps", "Does the work span several steps and systems, with reasoning needed between them?", "Look something up, decide, act in another system, check the result."],
        ["judg", "Judgment", "Does each case need interpretation of context, ambiguity or policy?", "Answer No if it follows fixed rules every time."],
        ["sop", "Written guidance", "Is there a written procedure, policy or template to steer it, or could you write one in a few days?", "An agent follows instructions about as well as a new colleague would follow the same document."],
        ["check", "Checkable output", "Is the output structured and checkable?", "A report, a filled form, an extraction, a decision memo. Not \"a good conversation\"."],
        ["def", "Clear scope", "Can you name the trigger, the inputs and what \"done\" looks like, in one sentence each?", "If you can't, it isn't ready to be scoped yet."]
      ]
    },
    {
      id: "worth", label: "STEP 3 OF 4", title: "Is it worth building?",
      intro: "An agent costs money per case and needs an owner. Make sure it pays back.",
      answers: [["y", "Yes"], ["p", "Partly"], ["n", "No"]],
      questions: [
        ["val", "Measurable value", "Is there a measurable outcome someone cares about?", "Cost, cycle time, capacity, revenue or risk reduction. Pick one number."],
        ["vol", "Enough volume", "Is there enough volume that automation pays back, once the cost per case is counted?", "A task done twice a month rarely is. A task done 200 times a week often is."],
        ["err", "Errors are survivable", "Can the work tolerate the agent's occasional mistakes, or can a person review before anything goes out?", "Answer No if a single wrong output causes serious harm and nobody would catch it."],
        ["ctrl", "Safety nets", "Are there layered checks, so one missed check doesn't reach the final output?", "A second reviewer, a reconciliation, an approval step, a limit on what it can do."],
        ["dur", "Still useful in a year", "Will this still be worth having in a year, or will new model features make it unnecessary soon?", "Building what the next model release gives you for free is wasted work."]
      ]
    },
    {
      id: "ready", label: "STEP 4 OF 4", title: "Are you ready to start?",
      intro: "A good idea can still stall here. Most schedule risk sits in this step.",
      answers: [["y", "In place"], ["d", "Has a date"], ["n", "Not yet"]],
      questions: [
        ["sys", "Systems and access", "Are the systems and APIs named, with access confirmed and a safe place to test?", "A test environment that behaves like the real one."],
        ["know", "Process knowledge", "Are the current procedures and edge cases written down?", "Including the cases experienced people handle by instinct."],
        ["data", "Real data", "Can you read real data, ideally with a way to take snapshots for testing?", "Tests built from real cases beat tests built from invented ones."],
        ["ppl", "People", "Is there an owner who settles disputes, an expert with time to review, and someone to build and maintain it?", "Plus a sponsor if it changes how a team works."],
        ["sec", "Security review", "Is the security and compliance review identified and started early?", "So it runs alongside the build instead of blocking go-live."]
      ]
    }
  ],
  // The rules, in order. The first that matches decides the verdict.
  rules: [
    "NO-GO, use something simpler: any Step 1 question is answered \"Yes, all of it\", or Judgment is No (fixed rules mean code).",
    "NO-GO, not now: Clear scope, Measurable value or Errors are survivable is No, or Step 2 or Step 3 scores under 7 of 10 (Yes = 2, Partly = 1, No = 0).",
    "GO, but not yet: the idea passes Steps 2 and 3, but any Step 4 item is Not yet.",
    "GO: the idea passes Steps 2 and 3, and every Step 4 item is in place or has a date. Any Step 1 Partly answers mean a hybrid: code or a single call for those steps, the agent only for the judgment."
  ],
  pass: 7
};
