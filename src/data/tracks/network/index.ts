import type { InteractiveLesson } from '@/types/curriculum';
import { ADDRESSING_SWITCHING_LESSONS } from './addressing-switching';
import { CAMPUS_REDUNDANCY_LESSONS } from './campus-redundancy';
import { INTERIOR_ROUTING_LESSONS } from './interior-routing';
import { CARRIER_EDGE_LESSONS } from './carrier-edge';
import { TRANSPORT_INTERNALS_LESSONS } from './transport-internals';

export const NETWORK_LESSONS: InteractiveLesson[] = [
  ...ADDRESSING_SWITCHING_LESSONS,
  ...CAMPUS_REDUNDANCY_LESSONS,
  ...INTERIOR_ROUTING_LESSONS,
  ...CARRIER_EDGE_LESSONS,
  ...TRANSPORT_INTERNALS_LESSONS,
];
