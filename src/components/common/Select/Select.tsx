import SelectList from '@/components/common/Select/SelectList';
import SelectOption from '@/components/common/Select/SelectOption';
import SelectRoot from '@/components/common/Select/SelectRoot';
import SelectTrigger from '@/components/common/Select/SelectTrigger';

const Select = Object.assign(SelectRoot, {
  Trigger: SelectTrigger,
  List: SelectList,
  Option: SelectOption,
});

export default Select;
