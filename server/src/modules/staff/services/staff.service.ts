import { Types } from "mongoose";
import bcrypt from "bcrypt";
import { AppError } from "../../../common/utils/error.js";
import { env } from "../../../common/config/env.js";
import { UserModel, type UserDocument } from "../../auth/auth.model.js";
import { StaffModel, type StaffProfileDocument, type StaffAvailability } from "../staff.model.js";
import type { CreateStaffBody, UpdateStaffBody } from "../staff.schema.js";
import type { StaffAvailabilityDTO, StaffDTO } from "shared-types";

type PaginationResult = {
  items: StaffDTO[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

const mapAvailability = (slot: StaffAvailability): StaffAvailabilityDTO => ({
  dayOfWeek: slot.dayOfWeek,
  startMinutes: slot.startMinutes,
  endMinutes: slot.endMinutes,
  appointmentTypes: slot.appointmentTypes.map((id) => id.toString())
});

type StaffWithUser = StaffProfileDocument & { userId: UserDocument };

const mapStaff = (staff: StaffWithUser): StaffDTO => ({
  id: staff._id.toString(),
  userId: staff.userId._id.toString(),
  name: staff.userId.name,
  email: staff.userId.email,
  role: staff.userId.role,
  timezone: staff.timezone,
  availability: staff.availability.map(mapAvailability),
  createdAt: staff.createdAt.toISOString(),
  updatedAt: staff.updatedAt.toISOString()
});

const hashPassword = async (password: string): Promise<string> => {
  return bcrypt.hash(password, env.BCRYPT_SALT_ROUNDS);
};

const buildSearchFilter = async (search?: string): Promise<Record<string, unknown>> => {
  if (!search) {
    return {};
  }

  const regex = new RegExp(search, "i");
  const matchedUsers = await UserModel.find({ $or: [{ name: regex }, { email: regex }] }).select("_id");
  const userIds = matchedUsers.map((user) => user._id);

  return {
    $or: [{ displayName: regex }, { userId: { $in: userIds } }]
  };
};

export const staffService = {
  list: async (page: number, limit: number, search?: string): Promise<PaginationResult> => {
    const filter = await buildSearchFilter(search);
    const total = await StaffModel.countDocuments(filter);
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const skip = (safePage - 1) * limit;

    const staff = await StaffModel.find(filter)
      .populate("userId")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    return {
      items: staff.map((item) => mapStaff(item as StaffWithUser)),
      page: safePage,
      limit,
      total,
      totalPages
    };
  },

  getById: async (id: string): Promise<StaffDTO> => {
    if (!Types.ObjectId.isValid(id)) {
      throw new AppError("Invalid staff id", 400, "INVALID_ID");
    }

    const staff = await StaffModel.findById(id).populate("userId");
    if (!staff) {
      throw new AppError("Staff not found", 404, "STAFF_NOT_FOUND");
    }

    return mapStaff(staff as StaffWithUser);
  },

  create: async (payload: CreateStaffBody): Promise<StaffDTO> => {
    const normalizedEmail = payload.email.toLowerCase().trim();
    const existing = await UserModel.findOne({ email: normalizedEmail }).lean();
    if (existing) {
      throw new AppError("Email already in use", 409, "EMAIL_EXISTS");
    }

    const passwordHash = await hashPassword(payload.password);
    const user = await UserModel.create({
      email: normalizedEmail,
      passwordHash,
      name: payload.name,
      role: payload.role,
      provider: "local"
    });

    try {
      const staff = await StaffModel.create({
        userId: user._id,
        displayName: payload.name,
        timezone: payload.timezone,
        availability:
          payload.availability?.map((slot) => ({
            dayOfWeek: slot.dayOfWeek,
            startMinutes: slot.startMinutes,
            endMinutes: slot.endMinutes,
            appointmentTypes: (slot.appointmentTypes ?? []).map((id) => new Types.ObjectId(id))
          })) ?? []
      });

      const populated = await staff.populate("userId");
      return mapStaff(populated as StaffWithUser);
    } catch (error) {
      await user.deleteOne();
      throw error;
    }
  },

  update: async (id: string, payload: UpdateStaffBody): Promise<StaffDTO> => {
    if (!Types.ObjectId.isValid(id)) {
      throw new AppError("Invalid staff id", 400, "INVALID_ID");
    }

    const staff = await StaffModel.findById(id).populate("userId");
    if (!staff) {
      throw new AppError("Staff not found", 404, "STAFF_NOT_FOUND");
    }

    const staffWithUser = staff as StaffWithUser;
    const user = staffWithUser.userId;

    if (payload.email !== undefined) {
      const normalizedEmail = payload.email.toLowerCase().trim();
      if (normalizedEmail !== user.email) {
        const existing = await UserModel.findOne({ email: normalizedEmail }).lean();
        if (existing) {
          throw new AppError("Email already in use", 409, "EMAIL_EXISTS");
        }
        user.email = normalizedEmail;
      }
    }
    if (payload.name !== undefined) {
      user.name = payload.name;
      staffWithUser.displayName = payload.name;
    }
    if (payload.role !== undefined) {
      user.role = payload.role;
    }
    if (payload.timezone !== undefined) {
      staffWithUser.timezone = payload.timezone;
    }
    if (payload.availability !== undefined) {
      staffWithUser.availability = payload.availability.map((slot) => ({
        dayOfWeek: slot.dayOfWeek,
        startMinutes: slot.startMinutes,
        endMinutes: slot.endMinutes,
        appointmentTypes: (slot.appointmentTypes ?? []).map((id) => new Types.ObjectId(id))
      }));
    }

    await Promise.all([user.save(), staffWithUser.save()]);

    return mapStaff(staffWithUser);
  },

  remove: async (id: string): Promise<void> => {
    if (!Types.ObjectId.isValid(id)) {
      throw new AppError("Invalid staff id", 400, "INVALID_ID");
    }

    const staff = await StaffModel.findById(id);
    if (!staff) {
      throw new AppError("Staff not found", 404, "STAFF_NOT_FOUND");
    }

    await UserModel.findByIdAndDelete(staff.userId);
    await staff.deleteOne();
  }
};
