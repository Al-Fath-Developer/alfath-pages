import {
  IsEmail,
  IsInt,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class UpdateProfileDto {
  @IsString()
  @IsOptional()
  @MinLength(2)
  name?: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsString()
  @IsOptional()
  nim?: string;

  @IsInt()
  @IsOptional()
  angkatan?: number;

  @IsString()
  @IsOptional()
  jurusan?: string;

  @IsString()
  @IsOptional()
  currentMood?: string;
}
