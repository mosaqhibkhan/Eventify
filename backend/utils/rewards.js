// Points for the 1st, 2nd and 3rd reporter of an event. Later reporters get 0.
const REWARDS = [50, 30, 20];

function rewardForPosition(position) {
  return REWARDS[position - 1] || 0;
}

module.exports = { REWARDS, rewardForPosition };
