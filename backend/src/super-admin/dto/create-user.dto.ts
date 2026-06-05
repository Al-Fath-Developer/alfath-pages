import {
  IsEmail,
  IsString,
  MinLength,
  IsOptional,
  IsIn,
} from 'class-validator';

export class CreateUserDto {
  @IsString()
  @MinLength(2)
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsString()
  @IsIn(['SUPER_ADMIN', 'FACULTY_ADMIN', 'MENTOR', 'KADER'])
  role: string;

  @IsString()
  @IsIn([
    'KETUA',
    'WAKIL_KETUA',
    'SEKBEND',
    'KEPALA_BIDANG',
    'WAKIL_KEPALA_BIDANG',
    'SEKBEND_BIDANG',
    'ANGGOTA',
  ])
  jabatan: string;

  @IsOptional()
  @IsString()
  facultyId?: string;

  @IsOptional()
  @IsString()
  bidangId?: string;

  @IsOptional()
  @IsString()
  @IsIn(['PENDING', 'ACTIVE', 'INACTIVE'])
  status?: string;
}

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  name?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  @MinLength(6)
  password?: string;

  @IsOptional()
  @IsString()
  @IsIn(['SUPER_ADMIN', 'FACULTY_ADMIN', 'MENTOR', 'KADER'])
  role?: string;

  @IsOptional()
  @IsString()
  @IsIn([
    'KETUA',
    'WAKIL_KETUA',
    'SEKBEND',
    'KEPALA_BIDANG',
    'WAKIL_KEPALA_BIDANG',
    'SEKBEND_BIDANG',
    'ANGGOTA',
  ])
  jabatan?: string;

  @IsOptional()
  @IsString()
  facultyId?: string;

  @IsOptional()
  @IsString()
  bidangId?: string;

  @IsOptional()
  @IsString()
  @IsIn(['PENDING', 'ACTIVE', 'INACTIVE'])
  status?: string;
}
