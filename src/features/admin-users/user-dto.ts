import type { z } from 'zod';
import type { CreateUserDto, UpdateUserDto, User } from '@/api/types';
import { toDateInputValue } from '@/lib/format';
import type { userCreateSchema, UserUpdateOutput, UserUpdateValues } from './schemas';

type CreateOutput = z.output<typeof userCreateSchema>;

/**
 * Forma → CreateUserDto. Bo'sh ixtiyoriy maydonlar yuborilmaydi.
 * `roleIds` bo'sh bo'lsa umuman yuborilmaydi: aks holda backend
 * user-roles:create + user-roles:delete ruxsatini talab qiladi.
 */
export function toCreateDto(v: CreateOutput): CreateUserDto {
  return {
    username: v.username,
    firstName: v.firstName,
    lastName: v.lastName,
    gender: v.gender,
    birthDate: v.birthDate,
    password: v.password,
    phoneNumber: v.phoneNumber || undefined,
    profileImage: v.profileImage || undefined,
    roleIds: v.roleIds.length ? v.roleIds : undefined,
  };
}

export function userToFormValues(u: User): UserUpdateValues {
  return {
    username: u.username,
    firstName: u.firstName,
    lastName: u.lastName,
    gender: u.gender,
    birthDate: toDateInputValue(u.birthDate),
    phoneNumber: u.phoneNumber ?? '',
    profileImage: u.profileImage ?? '',
    resetPassword: false,
    password: '',
  };
}

/**
 * Faqat o'zgargan maydonlarni yuboradi (PATCH). Ixtiyoriy maydon tozalansa `null` yuboriladi —
 * backend `@IsOptional()` null ni o'tkazib yuboradi va ustun tozalanadi.
 */
export function toUpdateDto(v: UserUpdateOutput, original: User): UpdateUserDto {
  const before = userToFormValues(original);
  const dto: UpdateUserDto = {};
  if (v.username !== before.username) dto.username = v.username;
  if (v.firstName !== before.firstName) dto.firstName = v.firstName;
  if (v.lastName !== before.lastName) dto.lastName = v.lastName;
  if (v.gender !== before.gender) dto.gender = v.gender;
  if (v.birthDate !== before.birthDate) dto.birthDate = v.birthDate;
  if (v.phoneNumber !== before.phoneNumber) dto.phoneNumber = v.phoneNumber || null;
  if (v.profileImage !== before.profileImage) dto.profileImage = v.profileImage || null;
  if (v.resetPassword && v.password) dto.password = v.password;
  return dto;
}
