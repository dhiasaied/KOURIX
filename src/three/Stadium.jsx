import { Bowl } from './stadium/Bowl';
import { Roof } from './stadium/Roof';
import { Field } from './stadium/Field';
import { Exterior } from './stadium/Exterior';
import { Extras } from './stadium/Extras';

/** The whole venue, modelled on the Hammadi Agrebi stadium in Radès. All geometry is procedural. */
export function Stadium({ segments }) {
  return (
    <group>
      <Field segments={segments} />
      <Bowl segments={segments} />
      <Roof segments={segments} />
      <Exterior segments={segments} />
      <Extras />
    </group>
  );
}
