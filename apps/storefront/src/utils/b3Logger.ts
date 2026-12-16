import { reportFailure } from './monitoring';

type B2BLoggerType = Pick<Console, 'error'>;

const b2bLogger: B2BLoggerType = {
  error: (...args) => {
    reportFailure(args.find((arg) => arg instanceof Error) ?? args[0]);
    // eslint-disable-next-line no-console
    console.error(...args);
  },
};

export default b2bLogger;
