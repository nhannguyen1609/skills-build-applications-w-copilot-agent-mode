import { Activity, Team, User, Workout } from '../models/index.js';
import mongoose from 'mongoose';

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!input || typeof input !== 'object') {
    throw Object.assign(new Error('Activity input is required'), { status: 400 });
  }

  const { userId, teamId, type, minutes } = input as {
    userId?: unknown;
    teamId?: unknown;
    type?: unknown;
    minutes?: unknown;
  };
  const objectIdPattern = /^[0-9a-fA-F]{24}$/;

  if (typeof userId !== 'string' || !objectIdPattern.test(userId)) {
    throw Object.assign(new Error('A valid userId is required'), { status: 400 });
  }
  if (typeof teamId !== 'string' || !objectIdPattern.test(teamId)) {
    throw Object.assign(new Error('A valid teamId is required'), { status: 400 });
  }
  if (typeof type !== 'string' || type.trim().length === 0) {
    throw Object.assign(new Error('Activity type is required'), { status: 400 });
  }
  if (typeof minutes !== 'number' || !Number.isFinite(minutes) || minutes <= 0) {
    throw Object.assign(new Error('Minutes must be a positive number'), { status: 400 });
  }

  const [user, team] = await Promise.all([
    User.findById(new mongoose.Types.ObjectId(userId)).lean(),
    Team.findById(new mongoose.Types.ObjectId(teamId)).lean(),
  ]);
  if (!user) {
    throw Object.assign(new Error('User not found'), { status: 404 });
  }
  if (!team) {
    throw Object.assign(new Error('Team not found'), { status: 404 });
  }

  return Activity.create({
    user: user._id,
    team: team._id,
    type: type.trim(),
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (!input || typeof input !== 'object') {
    throw Object.assign(new Error('Team input is required'), { status: 400 });
  }

  const { name, mascot, members = [] } = input as {
    name?: unknown;
    mascot?: unknown;
    members?: unknown;
  };
  if (typeof name !== 'string' || name.trim().length === 0) {
    throw Object.assign(new Error('Team name is required'), { status: 400 });
  }
  if (typeof mascot !== 'string' || mascot.trim().length === 0) {
    throw Object.assign(new Error('Team mascot is required'), { status: 400 });
  }
  if (!Array.isArray(members)) {
    throw Object.assign(new Error('Team members must be an array'), { status: 400 });
  }

  const objectIdPattern = /^[0-9a-fA-F]{24}$/;
  if (members.some((member) => typeof member !== 'string' || !objectIdPattern.test(member))) {
    throw Object.assign(new Error('Every team member must be a valid userId'), { status: 400 });
  }

  const memberIds = members.map((member) => new mongoose.Types.ObjectId(member as string));
  if (memberIds.length > 0) {
    const foundCount = await User.countDocuments({ _id: { $in: memberIds } });
    if (foundCount !== memberIds.length) {
      throw Object.assign(new Error('One or more team members were not found'), { status: 404 });
    }
  }

  return Team.create({
    name: name.trim(),
    mascot: mascot.trim(),
    members: memberIds,
  });
}

export async function getLeaderboard() {
  const totals = await Activity.aggregate([
    {
      $group: {
        _id: '$team',
        totalPoints: { $sum: '$points' },
      },
    },
  ]);

  if (totals.length === 0) {
    return [];
  }

  const teamIds = totals.map((entry) => entry._id);
  const teams = await Team.find({ _id: { $in: teamIds } }).lean();
  const teamNames = new Map(teams.map((team) => [team._id.toString(), team.name]));

  return totals
    .map((entry) => ({
      teamName: teamNames.get(entry._id.toString()) ?? 'Unknown team',
      totalPoints: entry.totalPoints,
    }))
    .sort((left, right) => right.totalPoints - left.totalPoints)
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  if (typeof userEmail !== 'string' || userEmail.trim().length === 0) {
    throw Object.assign(new Error('User not found'), { status: 404 });
  }

  const user = await User.findOne({ email: userEmail.trim() }).lean();
  if (!user) {
    throw Object.assign(new Error('User not found'), { status: 404 });
  }

  const recentActivity = await Activity.findOne({ user: user._id }).sort({ occurredAt: -1 }).lean();
  const activityType = recentActivity?.type?.toLowerCase();
  let focus = typeof user.fitnessGoal === 'string' ? user.fitnessGoal.toLowerCase() : '';

  if (activityType === 'run' || activityType === 'cycle') {
    focus = 'endurance';
  } else if (activityType === 'strength') {
    focus = 'strength';
  } else if (activityType === 'walk' || activityType === 'yoga') {
    focus = 'mobility';
  }

  let workout = focus
    ? await Workout.findOne({ focus: { $regex: `^${focus}$`, $options: 'i' } }).lean()
    : null;
  if (!workout) {
    workout = await Workout.findOne().lean();
  }

  if (!workout) {
    return [];
  }

  const activityReason = activityType ? ` based on your recent ${activityType} activity` : '';
  const goalReason = focus ? ` and ${focus} fitness goal` : '';
  return [{
    ...workout,
    reason: `Recommended${activityReason}${goalReason}`,
  }];
}

export { User };
