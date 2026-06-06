export const MISSION_LEVELS = Object.freeze([
  {
    id: 1,
    name: "Idea",
    prompt: "Write one idea you could create from before you consume.",
    minLength: 3
  },
  {
    id: 2,
    name: "Sentence",
    prompt: "Write one clear sentence you could post or expand later.",
    minLength: 12
  },
  {
    id: 3,
    name: "Note",
    prompt: "Write a short note with enough detail to revisit later.",
    minLength: 30
  },
  {
    id: 4,
    name: "Draft",
    prompt: "Write a rough draft that could become a post.",
    minLength: 80
  }
])

export const DEFAULT_PROGRESSION = Object.freeze({
  level: 1,
  completions: 0
})
