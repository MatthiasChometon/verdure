import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { PUSH_SERVICE_DOMAINS } from './constants';

export const isPushEndpoint = (value: unknown): boolean => {
  if (typeof value !== 'string') {
    return false;
  }
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  const host = url.hostname;
  return (
    url.protocol === 'https:' &&
    url.username === '' &&
    url.password === '' &&
    (url.port === '' || url.port === '443') &&
    PUSH_SERVICE_DOMAINS.some(
      (domain) => host === domain || host.endsWith(`.${domain}`),
    )
  );
};

@ValidatorConstraint({ name: 'isPushEndpoint' })
export class IsPushEndpointConstraint implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    return isPushEndpoint(value);
  }

  defaultMessage(args: ValidationArguments): string {
    return `${args.property} must be an https endpoint of a known push service.`;
  }
}

export const IsPushEndpoint =
  (options?: ValidationOptions) =>
  (object: object, propertyName: string): void => {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options,
      validator: IsPushEndpointConstraint,
    });
  };
