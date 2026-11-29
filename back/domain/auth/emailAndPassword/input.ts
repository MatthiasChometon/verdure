import {
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  MaxLength,
  MinLength,
} from 'class-validator';
import {
  LOCALES,
  NAME_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
} from './constants';

export class RegisterInput {
  @IsEmail()
  email: string;

  @MinLength(PASSWORD_MIN_LENGTH)
  @MaxLength(PASSWORD_MAX_LENGTH)
  password: string;

  @IsNotEmpty()
  @MaxLength(NAME_MAX_LENGTH)
  name: string;

  @IsOptional()
  @IsIn(LOCALES)
  locale?: string;
}

export class LoginInput {
  @IsEmail()
  email: string;

  @IsNotEmpty()
  password: string;
}

export class EmailInput {
  @IsEmail()
  email: string;
}

export class TokenInput {
  @IsNotEmpty()
  token: string;
}

export class ResetPasswordInput {
  @IsNotEmpty()
  token: string;

  @MinLength(PASSWORD_MIN_LENGTH)
  @MaxLength(PASSWORD_MAX_LENGTH)
  password: string;
}
