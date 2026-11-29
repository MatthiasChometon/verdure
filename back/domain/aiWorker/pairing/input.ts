import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { LABEL_MAX_LENGTH } from './constants';

export class StartPairingInput {
  @IsOptional()
  @IsString()
  @MaxLength(LABEL_MAX_LENGTH)
  label?: string;
}

export class PollPairingInput {
  @IsString()
  @IsNotEmpty()
  secret: string;
}
