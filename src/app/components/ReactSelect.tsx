import { FC } from 'react'
import Select from 'react-select'
import makeAnimated from 'react-select/animated'
import { ReactSelectProps } from '../helpers/Props'

const ReactSelect: FC<ReactSelectProps> = ({ options, onChange, isMulti = false, close = true }) => {
    const animatedComponents = makeAnimated()

    return (
        <Select
            closeMenuOnSelect={close}
            components={animatedComponents}
            isMulti={isMulti}
            options={options}
            onChange={onChange}
        />
    )
}


export default ReactSelect