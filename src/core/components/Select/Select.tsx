import SelectList from '@/core/components/Select/SelectList';
import SelectOption from '@/core/components/Select/SelectOption';
import SelectRoot from '@/core/components/Select/SelectRoot';
import SelectTrigger from '@/core/components/Select/SelectTrigger';

const Select = Object.assign(SelectRoot, {
  Trigger: SelectTrigger,
  List: SelectList,
  Option: SelectOption,
});

export default Select;
