import * as cdk from 'aws-cdk-lib';
import { getParams } from '../parameter';

// Same ranges as worklog and cis.jreast-esio.com
const COMPANY_CIDRS = [
  '157.71.0.0/16',
  '157.72.0.0/16',
  '157.73.0.0/16',
  '157.74.0.0/16',
  '157.75.0.0/16',
];

describe('IP address restriction', () => {
  test.each(['', 'dev'])(
    'environment "%s" allows only the company network',
    (env) => {
      const params = getParams(new cdk.App({ context: { env } }));
      expect(params.allowedIpV4AddressRanges).toEqual(COMPANY_CIDRS);
      expect(params.allowedIpV6AddressRanges ?? []).toEqual([]);
    }
  );
});
