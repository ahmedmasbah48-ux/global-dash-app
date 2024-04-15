import React, { ChangeEvent, MouseEvent } from 'react';
import { HiOutlineRefresh } from 'react-icons/hi'

interface FilterFormProps {
    fullName: string;
    setFullName: React.Dispatch<React.SetStateAction<string>>;
    orderDate: string;
    setOrderDate: React.Dispatch<React.SetStateAction<string>>;
    status: string | null;
    setStatus: React.Dispatch<React.SetStateAction<string | null>>;
    inputFilter: boolean;
    onFilterClick: () => void;
    isFilterLoading: boolean;
    onResetFilter: () => void;
}

const FilterForm: React.FC<FilterFormProps> = ({
    fullName,
    setFullName,
    orderDate,
    setOrderDate,
    status,
    setStatus,
    inputFilter,
    onFilterClick,
    isFilterLoading,
    onResetFilter,
}) => {
    const handleFullNameChange = (e: ChangeEvent<HTMLInputElement>) => {
        setFullName(e.target.value);
    };

    const handleOrderDateChange = (e: ChangeEvent<HTMLInputElement>) => {
        setOrderDate(e.target.value);
    };

    const handleStatusChange = (e: ChangeEvent<HTMLInputElement>) => {
        setStatus(e.target.value);
    };

    const handleFilterButtonClick = (e: MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        onFilterClick();
    };

    const handleResetFilterButtonClick = (e: MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        onResetFilter();
    };

    return (
        <div className={`card mb-4 py-5`}>

            <div className='card-body py-3'>
                <div className="container">
                    <div className="row justify-content-start align-items-center">

                        {/* Start Client Name */}
                        <div className="col-md-6 col-lg-6 col-xl-3 col-12">
                            <label className='col-lg-8 col-md-8 col-form-label fw-bold fs-6'>
                                Nom de client
                            </label>
                            <input
                                className="form-control "
                                type="search" aria-label="Search"
                                placeholder='Nom de Client'
                                value={fullName}
                                onChange={(e) => {
                                    setFullName(e.target.value)
                                }} />

                        </div>
                        {/* End Client Name */}

                        {/* Start Order Date */}
                        <div className="col-md-6 col-lg-6 col-xl-3 col-12">
                            <label className='col-lg-8 col-md-8 col-form-label fw-bold fs-6'>
                                Date de commande
                            </label>
                            <input
                                type='date'
                                name='dateDebut'
                                className='form-control form-control-lg form-control-solid'
                                placeholder='Date de debut de pack'
                                onChange={(e) => setOrderDate(e.target.value)}
                                value={orderDate}
                            />
                        </div>
                        {/* End Order Date */}

                        {/* Start Status */}
                        <div className="col-md-6 col-lg-6 col-xl-6 col-12">
                            <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>
                                Statut de commande
                            </label>
                            <div className='form-check form-check-custom form-check-solid form-check-info'>

                                {/* Validate */}

                                <input
                                    type='checkbox'
                                    name='status'
                                    id='validate'
                                    className='form-check-input scale-1'
                                    checked={status === 'validate'}
                                    onChange={() => setStatus('validate')}
                                    value={'validate'}
                                />
                                <label htmlFor='validate' className='ms-3 col-form-label fw-bold fs-5'>
                                    Validé
                                </label>

                                {/* Pending */}

                                <input
                                    type='checkbox'
                                    name='status'
                                    id='pending'
                                    className='form-check-input ms-4 scale-1'
                                    checked={status === 'pending'}
                                    onChange={() => setStatus('pending')}
                                    value={'pending'}
                                />
                                <label htmlFor='pending' className='ms-3 col-form-label fw-bold fs-5'>
                                    En cours
                                </label>


                                {/* shipping */}

                                <input
                                    type='checkbox'
                                    name='status'
                                    id='shipping'
                                    className='form-check-input ms-4 scale-1'
                                    checked={status === 'shipping'}
                                    onChange={() => setStatus('shipping')}
                                    value={'shipping'}
                                />
                                <label htmlFor='shipping' className='ms-3 col-form-label fw-bold fs-5'>
                                    Expédier
                                </label>


                                {/* Annuler */}

                                <input
                                    type='checkbox'
                                    name='status'
                                    id='annuler'
                                    className='form-check-input ms-4 scale-1'
                                    checked={status === 'annuler'}
                                    onChange={() => {
                                        setStatus('annuler')
                                        // filterData()
                                    }}
                                    value={'annuler'}
                                />
                                <label htmlFor='annuler' className='ms-3 col-form-label fw-bold fs-5'>
                                    Annuler
                                </label>

                            </div>
                        </div>
                        {/* End Status */}

                        {/* Start Apply Filter */}
                        <div className="col-md-6 col-lg-6 col-xl-2 col-12">
                            <button
                                onClick={handleFilterButtonClick}
                                disabled={!inputFilter}
                                className="btn btn-light-primary me-3 fw-bold"
                            >
                                Filtrer
                            </button>

                            <div className="reset-filter ">
                                <button className="ico" onClick={handleResetFilterButtonClick}>
                                    <HiOutlineRefresh className='filter-icon sshadow' />
                                </button>
                            </div>

                        </div>
                        {/* End Apply Filter */}


                    </div>
                </div>
            </div>

        </div>
    );
};

export default FilterForm;
